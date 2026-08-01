// Unit conversion utilities for frontend inventory management

const LIQUID_UNITS = ['ml', 'l', 'cups', 'tablespoons', 'teaspoons'];
const WEIGHT_UNITS = ['g', 'kg', 'mg'];
const COUNT_UNITS = ['pieces', 'packets', 'piece', 'pc', 'pcs', 'packet', 'pkt', 'pkts'];

// Ingredient-specific grams per tablespoon conversions
const INGREDIENT_GRAMS_PER_TABLESPOON = {
  "black pepper": 7,
  "butter": 14,
  "caesar dressing": 15,
  "chia seeds": 12,
  "chili powder": 8,
  "chocolate sauce": 20,
  "cinnamon": 7.8,
  "cumin": 6.3,
  "curry powder": 6.3,
  "dill": 3,
  "fresh dill": 3,
  "garam masala": 6,
  "garlic powder": 9.3,
  "honey": 21,
  "hummus": 15,
  "lemon juice": 15.5,
  "mayonnaise": 14,
  "milk": 15.3,
  "mustard": 15,
  "olive oil": 13.5,
  "paprika": 6.9,
  "parsley": 3.8,
  "peanut butter": 16,
  "pepper": 7,
  "ranch dressing": 15,
  "red pepper flakes": 5.4,
  "salsa": 16,
  "salt": 18,
  "sour cream": 15,
  "soy sauce": 16,
  "sugar": 12.5,
  "tahini": 15,
  "turmeric": 9,
  "vanilla extract": 13
};

// Ingredient name normalization with aliases
const INGREDIENT_ALIASES = {
  "pepper": "black pepper",
  "ground black pepper": "black pepper",
  "granulated sugar": "sugar",
  "white sugar": "sugar",
  "caster sugar": "sugar",
  "ground cinnamon": "cinnamon",
  "extra virgin olive oil": "olive oil",
  "chilli powder": "chili powder",
  "ground cumin": "cumin",
  "ground turmeric": "turmeric"
};

// Unit normalization mapping - converts various unit names to standard form
const UNIT_NORMALIZATION = {
  // Volume units
  'l': 'l',
  'L': 'l',
  'liter': 'l',
  'liters': 'l',
  'litre': 'l',
  'litres': 'l',
  'ml': 'ml',
  'milliliter': 'ml',
  'milliliters': 'ml',
  'millilitre': 'ml',
  'millilitres': 'ml',
  'cups': 'cups',
  'cup': 'cups',
  'tablespoons': 'tablespoons',
  'tablespoon': 'tablespoons',
  'tbsp': 'tablespoons',
  'tbs': 'tablespoons',
  'teaspoons': 'teaspoons',
  'teaspoon': 'teaspoons',
  'tsp': 'teaspoons',
  
  // Weight units
  'kg': 'kg',
  'kilogram': 'kg',
  'kilograms': 'kg',
  'g': 'g',
  'gram': 'g',
  'grams': 'g',
  'mg': 'mg',
  'milligram': 'mg',
  'milligrams': 'mg',
  
  // Count units
  'pieces': 'pieces',
  'piece': 'pieces',
  'pc': 'pieces',
  'pcs': 'pieces',
  'packets': 'packets',
  'packet': 'packets',
  'pkt': 'packets',
  'pkts': 'packets',
};

const UNIT_TO_BASE = {
  ml: { base: 'ml', factor: 1 },
  l: { base: 'ml', factor: 1000 },
  g: { base: 'mg', factor: 1000 },
  kg: { base: 'mg', factor: 1000000 },
  mg: { base: 'mg', factor: 1 },
  pieces: { base: 'pieces', factor: 1 },
  packets: { base: 'packets', factor: 1 }, // Different base unit to prevent conversion
  cups: { base: 'ml', factor: 240 },
  tablespoons: { base: 'ml', factor: 15 },
  teaspoons: { base: 'ml', factor: 5 },
};

function normalizeUnit(unit) {
  if (!unit) return 'pieces';
  const normalized = UNIT_NORMALIZATION[unit.toLowerCase().trim()];
  return normalized || unit.toLowerCase();
}

function getUnitType(unit) {
  const normalized = normalizeUnit(unit);
  if (LIQUID_UNITS.includes(normalized)) return 'liquid';
  if (WEIGHT_UNITS.includes(normalized)) return 'weight';
  return 'count';
}

function convertToBase(quantity, unit) {
  const normalized = normalizeUnit(unit);
  const config = UNIT_TO_BASE[normalized];
  if (!config) return { quantity, baseUnit: normalized };
  return { quantity: quantity * config.factor, baseUnit: config.base };
}

function canConvert(unit1, unit2, ingredientName = null) {
  const type1 = getUnitType(unit1);
  const type2 = getUnitType(unit2);
  
  const normalized1 = normalizeUnit(unit1);
  const normalized2 = normalizeUnit(unit2);
  
  // Check for ingredient-specific conversion between weight and spoons
  if (ingredientName && ((type1 === 'weight' && (normalized2 === 'tablespoons' || normalized2 === 'teaspoons')) ||
                          (type2 === 'weight' && (normalized1 === 'tablespoons' || normalized1 === 'teaspoons')))) {
    return getGramsPerTablespoon(ingredientName) !== undefined;
  }
  
  if (type1 !== type2) return false;
  
  const base1 = UNIT_TO_BASE[normalized1]?.base;
  const base2 = UNIT_TO_BASE[normalized2]?.base;
  
  // Special case: packets cannot convert to pieces even though both are count units
  if ((normalized1 === 'packets' && normalized2 === 'pieces') || 
      (normalized1 === 'pieces' && normalized2 === 'packets')) {
    return false;
  }
  
  return base1 === base2;
}

function normalizeIngredientName(name) {
  if (!name) return '';
  let normalized = name.toLowerCase().trim();
  // Remove hyphens and extra spaces
  normalized = normalized.replace(/-/g, ' ').replace(/\s+/g, ' ');
  // Remove trailing 's' for simple pluralization
  if (normalized.endsWith('s') && normalized.length > 2) {
    normalized = normalized.slice(0, -1);
  }
  // Check for aliases
  if (INGREDIENT_ALIASES[normalized]) {
    return INGREDIENT_ALIASES[normalized];
  }
  return normalized;
}

function getGramsPerTablespoon(ingredientName) {
  const normalized = normalizeIngredientName(ingredientName);
  return INGREDIENT_GRAMS_PER_TABLESPOON[normalized];
}

function convertIngredientToGrams(quantity, unit, ingredientName) {
  const normalizedUnit = normalizeUnit(unit);
  
  // If already in weight units, convert to grams
  if (WEIGHT_UNITS.includes(normalizedUnit)) {
    const base = convertToBase(quantity, normalizedUnit);
    return base.quantity / 1000; // Convert mg to g
  }
  
  // If in tablespoons or teaspoons, use ingredient-specific conversion
  if (normalizedUnit === 'tablespoons' || normalizedUnit === 'teaspoons') {
    const gramsPerTablespoon = getGramsPerTablespoon(ingredientName);
    if (!gramsPerTablespoon) {
      throw new Error(`Gram conversion not configured for ingredient: ${ingredientName}`);
    }
    
    const multiplier = normalizedUnit === 'tablespoons' ? 1 : 1/3;
    return quantity * gramsPerTablespoon * multiplier;
  }
  
  // If in volume units, cannot convert to weight without ingredient info
  throw new Error(`Cannot convert ${unit} to grams for ${ingredientName} without density information`);
}

function convertGramsToUnit(grams, targetUnit, ingredientName) {
  const normalizedUnit = normalizeUnit(targetUnit);
  
  // Convert to weight units
  if (WEIGHT_UNITS.includes(normalizedUnit)) {
    const base = grams * 1000; // Convert g to mg
    return convertFromBase(base, 'mg', normalizedUnit);
  }
  
  // Convert to tablespoons or teaspoons
  if (normalizedUnit === 'tablespoons' || normalizedUnit === 'teaspoons') {
    const gramsPerTablespoon = getGramsPerTablespoon(ingredientName);
    if (!gramsPerTablespoon) {
      throw new Error(`Gram conversion not configured for ingredient: ${ingredientName}`);
    }
    
    const multiplier = normalizedUnit === 'tablespoons' ? 1 : 3;
    return { quantity: grams / gramsPerTablespoon * multiplier, unit: normalizedUnit };
  }
  
  throw new Error(`Cannot convert grams to ${targetUnit}`);
}

function checkIngredientAvailability(ingredient, inventoryItem) {
  if (!inventoryItem) {
    return { available: false, reason: 'missing' };
  }

  const ingName = normalizeIngredientName(ingredient.name);
  const invName = normalizeIngredientName(inventoryItem.name);
  
  if (ingName !== invName && !invName.includes(ingName) && !ingName.includes(invName)) {
    return { available: false, reason: 'name_mismatch' };
  }

  if (!canConvert(ingredient.unit, inventoryItem.unit, ingredient.name)) {
    return { 
      available: false, 
      reason: 'unit_mismatch',
      message: `Unit mismatch: inventory is stored as ${inventoryItem.unit}, but recipe requires ${ingredient.unit}`
    };
  }

  // Convert both to grams for comparison if needed
  let invQuantity, reqQuantity;
  
  try {
    invQuantity = convertIngredientToGrams(inventoryItem.quantity, inventoryItem.unit, ingredient.name);
    reqQuantity = convertIngredientToGrams(ingredient.quantity, ingredient.unit, ingredient.name);
  } catch (e) {
    // If ingredient-specific conversion fails, fall back to standard conversion
    const invBase = convertToBase(inventoryItem.quantity, inventoryItem.unit);
    const reqBase = convertToBase(ingredient.quantity, ingredient.unit);
    invQuantity = invBase.quantity / 1000; // Convert to grams
    reqQuantity = reqBase.quantity / 1000;
  }

  if (invQuantity < reqQuantity) {
    return { 
      available: false, 
      reason: 'insufficient',
      message: `Insufficient ${ingredient.name}: you have ${inventoryItem.quantity} ${inventoryItem.unit}, but recipe requires ${ingredient.quantity} ${ingredient.unit}`
    };
  }

  return { 
    available: true, 
    item: inventoryItem,
    remainingQuantity: invQuantity - reqQuantity,
    remainingUnit: 'g'
  };
}

function calculateRemainingQuantity(currentQty, currentUnit, consumedQty, consumedUnit, ingredientName = null) {
  // Try ingredient-specific conversion first
  if (ingredientName) {
    try {
      const currentGrams = convertIngredientToGrams(currentQty, currentUnit, ingredientName);
      const consumedGrams = convertIngredientToGrams(consumedQty, consumedUnit, ingredientName);
      const remainingGrams = currentGrams - consumedGrams;
      
      if (remainingGrams <= 0) {
        return { quantity: 0, unit: normalizeUnit(currentUnit) };
      }
      
      // Convert back to original unit
      const remaining = convertGramsToUnit(remainingGrams, currentUnit, ingredientName);
      return {
        quantity: Math.round(remaining.quantity * 100) / 100,
        unit: remaining.unit
      };
    } catch (e) {
      // Fall back to standard conversion if ingredient-specific fails
    }
  }
  
  // Standard conversion
  const current = convertToBase(currentQty, currentUnit);
  const consumed = convertToBase(consumedQty, consumedUnit);
  const remaining = current.quantity - consumed.quantity;
  
  // Convert back to original unit for display
  const config = UNIT_TO_BASE[normalizeUnit(currentUnit)];
  if (config && config.base === current.baseUnit) {
    return {
      quantity: Math.round((remaining / config.factor) * 100) / 100,
      unit: normalizeUnit(currentUnit)
    };
  }
  
  return { quantity: remaining, unit: current.baseUnit };
}

// Export as named exports for ES6 modules
export {
  normalizeUnit,
  getUnitType,
  convertToBase,
  canConvert,
  normalizeIngredientName,
  checkIngredientAvailability,
  calculateRemainingQuantity,
  getGramsPerTablespoon,
  convertIngredientToGrams,
  convertGramsToUnit,
  UNIT_NORMALIZATION,
  UNIT_TO_BASE,
  INGREDIENT_GRAMS_PER_TABLESPOON,
  INGREDIENT_ALIASES,
};
