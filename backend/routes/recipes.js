const express = require('express');
const axios = require('axios');
const Recipe = require('../models/Recipe');
const FoodItem = require('../models/FoodItem');
const CookedRecipe = require('../models/CookedRecipe');
const ShoppingListItem = require('../models/ShoppingListItem');
const ConsumptionRecord = require('../models/ConsumptionRecord');
const { auth } = require('../middleware/auth');
const { recommendRecipes, ingredientMatchesInventory, checkIngredientAvailability } = require('../utils/recipeEngine');
const { deductQuantity, convertToBase, normalizeUnit, normalizeIngredientName, convertIngredientToGrams, convertGramsToUnit } = require('../utils/unitConversion');
const { deductQuantity, convertToBase, canConvert, normalizeUnit, normalizeIngredientName } = require('../utils/unitConversion');

const router = express.Router();

router.use(auth);

router.get('/', async (req, res) => {
  try {
    const recipes = await Recipe.find().sort({ name: 1 });
    res.json({ recipes });
  } catch (error) {
    res.status(500).json({ message: 'Failed to fetch recipes.' });
  }
});

router.post('/', async (req, res) => {
  try {
    const recipe = await Recipe.create(req.body);
    res.status(201).json({ message: 'Recipe created!', recipe });
  } catch (error) {
    res.status(500).json({ message: 'Failed to create recipe.' });
  }
});

router.get('/recommendations', async (req, res) => {
  try {
    const { mood } = req.query;
    const inventory = await FoodItem.find({ userId: req.userId });
    let recipes = await Recipe.find();

    // Optional: fetch from Spoonacular API if key is set
    if (process.env.SPOONACULAR_API_KEY && process.env.SPOONACULAR_API_KEY !== 'your_spoonacular_api_key') {
      try {
        const ingredients = inventory.map((i) => i.name).join(',');
        const response = await axios.get('https://api.spoonacular.com/recipes/findByIngredients', {
          params: {
            ingredients,
            number: 5,
            apiKey: process.env.SPOONACULAR_API_KEY,
          },
          timeout: 5000,
        });
        // Spoonacular results can supplement local recipes (future AI integration point)
        if (response.data?.length) {
          console.log(`Spoonacular returned ${response.data.length} recipes`);
        }
      } catch (apiErr) {
        // Fallback to local/TheMealDB-style rule-based engine
        console.log('Spoonacular unavailable, using local recommendations');
      }
    }

    const recommendations = recommendRecipes(recipes, inventory, req.user, mood || null);
    res.json({ recommendations, source: 'rule-based' });
  } catch (error) {
    res.status(500).json({ message: 'Failed to get recommendations.', error: error.message });
  }
});

router.post('/:id/cooked', async (req, res) => {
  try {
    const recipe = await Recipe.findById(req.params.id);
    if (!recipe) return res.status(404).json({ message: 'Recipe not found.' });

    const inventory = await FoodItem.find({ userId: req.userId });
    
    // Validation phase: check all ingredients before making any changes
    const validationErrors = [];
    const deductionPlan = [];

    for (const ing of recipe.ingredients) {
      const invItem = inventory.find((item) => ingredientMatchesInventory(ing.name, [item]));
      
      // Use the improved availability check
      const availability = checkIngredientAvailability(ing, invItem);
      
      if (!availability.available) {
        if (availability.message) {
          validationErrors.push(availability.message);
        } else {
          validationErrors.push(`${ing.name} is missing from your inventory`);
        }
        continue;
      }

      // Calculate the deduction result using normalized units and ingredient-specific conversion
      const result = deductQuantity(invItem.quantity, invItem.unit, ing.quantity, ing.unit, ing.name);
      
      deductionPlan.push({
        ingredient: ing,
        inventoryItem: invItem,
        result: result
      });
    }

    if (validationErrors.length > 0) {
      return res.status(400).json({
        message: 'Cannot start cooking: ingredient validation failed',
        errors: validationErrors
      });
    }

    // Execution phase: all validations passed, now deduct quantities
    const ingredientsUsed = [];
    const addedToShoppingList = [];
    const updatedInventory = [];

    for (const plan of deductionPlan) {
      const { ingredient, inventoryItem, result } = plan;
      
      ingredientsUsed.push({ name: ingredient.name, quantity: ingredient.quantity, unit: ingredient.unit });

      let consumedBase;
      try {
        // Try ingredient-specific conversion first
        const consumedGrams = convertIngredientToGrams(ingredient.quantity, ingredient.unit, ingredient.name);
        consumedBase = { quantity: consumedGrams * 1000, baseUnit: 'mg' }; // Convert to mg
      } catch (e) {
        // Fall back to standard conversion
        consumedBase = convertToBase(ingredient.quantity, ingredient.unit);
      }
      
      const pricePerBase = inventoryItem.baseQuantity > 0 ? inventoryItem.price / inventoryItem.baseQuantity : 0;

      await ConsumptionRecord.create({
        userId: req.userId,
        foodId: inventoryItem._id,
        foodName: inventoryItem.name,
        consumedQuantity: ingredient.quantity,
        consumedUnit: ingredient.unit,
        priceValue: Math.round(pricePerBase * consumedBase.quantity * 100) / 100,
      });

      if (result.isEmpty) {
        await FoodItem.findByIdAndDelete(inventoryItem._id);

        const existing = await ShoppingListItem.findOne({
          userId: req.userId,
          name: { $regex: new RegExp(`^${inventoryItem.name}$`, 'i') },
          status: 'Pending',
        });
        if (!existing) {
          await ShoppingListItem.create({
            userId: req.userId,
            name: inventoryItem.name,
            quantity: 1,
            unit: inventoryItem.unit,
            source: 'consumed',
            priority: 'Medium',
          });
          addedToShoppingList.push(inventoryItem.name);
        }
      } else {
        // Convert remaining quantity back to the original unit for storage
        const remainingInOriginalUnit = convertFromBase(
          result.baseQuantity, 
          result.baseUnit, 
          inventoryItem.unit
        );
        
        inventoryItem.quantity = Math.round(remainingInOriginalUnit.quantity * 100) / 100;
        inventoryItem.unit = inventoryItem.unit; // Keep original unit
        inventoryItem.baseQuantity = result.baseQuantity;
        inventoryItem.baseUnit = result.baseUnit;
        await inventoryItem.save();
        updatedInventory.push(inventoryItem);
      }
    }

    await CookedRecipe.create({
      userId: req.userId,
      recipeId: recipe._id,
      recipeName: recipe.name,
      ingredientsUsed,
    });

    res.json({
      message: 'Cooking started. Inventory updated successfully.',
      ingredientsUsed,
      addedToShoppingList,
      updatedInventory
    });
  } catch (error) {
    res.status(500).json({ message: 'Failed to mark recipe as cooked.', error: error.message });
  }
});

module.exports = router;
