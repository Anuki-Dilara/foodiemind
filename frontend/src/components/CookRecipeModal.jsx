import { useState, useEffect } from 'react';
import CuteButton from './CuteButton';
import API from '../utils/api';
import { checkIngredientAvailability, calculateRemainingQuantity, normalizeIngredientName, convertIngredientToGrams } from '../utils/unitConversion.js';

export default function CookRecipeModal({ isOpen, onClose, recipe, onConfirm, onCookingComplete }) {
  const [loading, setLoading] = useState(false);
  const [inventory, setInventory] = useState([]);
  const [error, setError] = useState(null);
  const [ingredientStatuses, setIngredientStatuses] = useState([]);

  useEffect(() => {
    if (isOpen) {
      setError(null);
      API.get('/inventory')
        .then((res) => setInventory(res.data.items || []))
        .catch(() => setInventory([]));
    }
  }, [isOpen]);

  useEffect(() => {
    if (isOpen && recipe?.ingredients && inventory.length > 0) {
      const statuses = recipe.ingredients.map(ingredient => {
        const matchingItem = inventory.find(item => {
          const ingName = normalizeIngredientName(ingredient.name);
          const invName = normalizeIngredientName(item.name);
          return ingName === invName || invName.includes(ingName) || ingName.includes(invName);
        });
        
        const status = checkIngredientAvailability(ingredient, matchingItem);
        return {
          ingredient,
          status,
          matchingItem
        };
      });
      setIngredientStatuses(statuses);
    }
  }, [isOpen, recipe, inventory]);

  if (!isOpen || !recipe) return null;

  const handleCook = async () => {
    setLoading(true);
    setError(null);
    try {
      const response = await onConfirm(recipe);
      if (onCookingComplete) {
        onCookingComplete();
      }
      onClose();
    } catch (e) {
      setError(e.response?.data?.message || e.response?.data?.errors?.join(', ') || 'Failed to start cooking');
    } finally {
      setLoading(false);
    }
  };

  const canStartCooking = () => {
    return ingredientStatuses.every(s => s.status.available);
  };

  const getCookingBlockers = () => {
    const blockers = ingredientStatuses
      .filter(s => !s.status.available)
      .map(s => {
        if (s.status.reason === 'missing') {
          return `${s.ingredient.name} is missing`;
        } else if (s.status.reason === 'unit_mismatch') {
          return `${s.ingredient.name} uses incompatible units`;
        } else if (s.status.reason === 'insufficient') {
          return `${s.ingredient.name} is insufficient`;
        }
        return `${s.ingredient.name} is not available`;
      });
    return blockers;
  };

  const getInventoryUsage = () => {
    return ingredientStatuses
      .filter(s => s.status.available)
      .map(s => {
        const remaining = calculateRemainingQuantity(
          s.matchingItem.quantity,
          s.matchingItem.unit,
          s.ingredient.quantity,
          s.ingredient.unit,
          s.ingredient.name
        );
        
        // Calculate converted amount for display when useful
        let convertedAmount = null;
        try {
          const requiredGrams = convertIngredientToGrams(s.ingredient.quantity, s.ingredient.unit, s.ingredient.name);
          convertedAmount = `${Math.round(requiredGrams)} g`;
        } catch (e) {
          // No conversion available
        }
        
        return {
          name: s.ingredient.name,
          required: `${s.ingredient.quantity} ${s.ingredient.unit}`,
          converted: convertedAmount,
          remaining: `${remaining.quantity} ${remaining.unit}`,
          original: `${s.matchingItem.quantity} ${s.matchingItem.unit}`
        };
      });
  };

  const getAllergyWarnings = () => {
    const commonAllergens = ['milk', 'eggs', 'fish', 'shellfish', 'tree nuts', 'peanuts', 'wheat', 'soy', 'gluten', 'dairy'];
    const foundAllergens = [];
    
    recipe.ingredients?.forEach((ing) => {
      const lowerName = ing.name.toLowerCase();
      commonAllergens.forEach((allergen) => {
        if (lowerName.includes(allergen) && !foundAllergens.includes(allergen)) {
          foundAllergens.push(allergen.charAt(0).toUpperCase() + allergen.slice(1));
        }
      });
    });
    
    return foundAllergens;
  };

  const allergens = getAllergyWarnings();

  return (
    <div className="fixed inset-0 bg-charcoal/50 backdrop-blur-sm z-50 flex items-center justify-center p-4">
      <div className="bg-white rounded-3xl shadow-soft max-w-2xl w-full max-h-[90vh] overflow-hidden animate-fade-in flex flex-col">
        {/* Recipe Image Banner */}
        <div className="relative h-56 bg-gradient-to-br from-primary/30 to-secondary/30 flex-shrink-0">
          {recipe.image ? (
            <img 
              src={recipe.image} 
              alt={recipe.name} 
              className="w-full h-full object-cover"
            />
          ) : (
            <div className="w-full h-full flex items-center justify-center">
              <span className="text-8xl">🍳</span>
            </div>
          )}
          <button 
            onClick={onClose}
            className="absolute top-4 right-4 bg-white/90 hover:bg-white text-charcoal rounded-full p-2 shadow-lg transition-all hover:scale-110"
          >
            <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
            </svg>
          </button>
        </div>

        {/* Scrollable Content */}
        <div className="flex-1 overflow-y-auto p-6">
          {/* Recipe Header */}
          <div className="mb-6">
            <h2 className="text-2xl font-bold text-charcoal mb-2">{recipe.name}</h2>
            {recipe.description && (
              <p className="text-charcoal/70 text-sm mb-4">{recipe.description}</p>
            )}
            
            {/* Quick Info Tags */}
            <div className="flex flex-wrap gap-2">
              <span className="bg-info/20 text-charcoal text-xs font-semibold px-3 py-1.5 rounded-lg">
                ⏱ {recipe.cookingTime || 30} min
              </span>
              <span className="bg-primary/20 text-charcoal text-xs font-semibold px-3 py-1.5 rounded-lg">
                👨‍🍳 {recipe.difficulty || 'Easy'}
              </span>
              {recipe.dietaryType?.slice(0, 2).map((d) => (
                <span key={d} className="bg-secondary/30 text-charcoal text-xs font-semibold px-3 py-1.5 rounded-lg">
                  🥗 {d}
                </span>
              ))}
              {recipe.moodTags?.slice(0, 2).map((m) => (
                <span key={m} className="bg-accent/30 text-charcoal text-xs font-semibold px-3 py-1.5 rounded-lg">
                  😊 {m}
                </span>
              ))}
            </div>
          </div>

          {/* Summary Cards */}
          <div className="grid grid-cols-3 gap-3 mb-6">
            <div className="bg-cream rounded-xl p-3 text-center">
              <p className="text-xs text-charcoal/50 mb-1">Ingredients</p>
              <p className="text-lg font-bold text-charcoal">{recipe.ingredients?.length || 0}</p>
            </div>
            <div className="bg-cream rounded-xl p-3 text-center">
              <p className="text-xs text-charcoal/50 mb-1">Time</p>
              <p className="text-lg font-bold text-charcoal">{recipe.cookingTime || 30}m</p>
            </div>
            <div className="bg-cream rounded-xl p-3 text-center">
              <p className="text-xs text-charcoal/50 mb-1">Difficulty</p>
              <p className="text-lg font-bold text-charcoal">{recipe.difficulty || 'Easy'}</p>
            </div>
          </div>

          {/* Ingredients Section */}
          <div className="mb-6">
            <h3 className="text-lg font-bold text-charcoal mb-3 flex items-center gap-2">
              🛒 Ingredients
            </h3>
            <div className="bg-cream rounded-xl p-4 space-y-2">
              {ingredientStatuses.map((s, i) => (
                <div 
                  key={i} 
                  className="flex items-center justify-between p-3 bg-white rounded-lg border-2 transition-all"
                  style={{ 
                    borderColor: s.status.available ? '#6BCB77' : '#FF6B6B',
                    backgroundColor: s.status.available ? 'rgba(107, 203, 119, 0.05)' : 'rgba(255, 107, 107, 0.05)'
                  }}
                >
                  <div className="flex items-center gap-3">
                    <span className="text-lg">
                      {s.status.available ? '✅' : '❌'}
                    </span>
                    <div>
                      <p className="font-semibold text-charcoal text-sm">{s.ingredient.name}</p>
                      <p className="text-xs text-charcoal/60">{s.ingredient.quantity} {s.ingredient.unit}</p>
                    </div>
                  </div>
                  <span 
                    className={`text-xs font-bold px-2 py-1 rounded-full ${
                      s.status.available 
                        ? 'bg-success/20 text-success' 
                        : 'bg-danger/20 text-danger'
                    }`}
                  >
                    {s.status.available ? 'Available' : s.status.reason === 'unit_mismatch' ? 'Unit Mismatch' : 'Missing'}
                  </span>
                </div>
              ))}
            </div>
          </div>

          {/* Cooking Instructions */}
          <div className="mb-6">
            <h3 className="text-lg font-bold text-charcoal mb-3 flex items-center gap-2">
              👩‍🍳 Cooking Instructions
            </h3>
            <div className="space-y-3">
              {recipe.instructions?.map((instruction, i) => (
                <div key={i} className="bg-cream rounded-xl p-4 flex gap-4">
                  <div className="flex-shrink-0 w-8 h-8 bg-primary rounded-full flex items-center justify-center text-charcoal font-bold text-sm">
                    {i + 1}
                  </div>
                  <p className="text-charcoal text-sm leading-relaxed">{instruction}</p>
                </div>
              ))}
            </div>
          </div>

          {/* Allergy Warnings */}
          <div className="mb-6">
            <h3 className="text-lg font-bold text-charcoal mb-3 flex items-center gap-2">
              ⚠️ Allergy Information
            </h3>
            <div className={`rounded-xl p-4 ${
              allergens.length > 0 
                ? 'bg-warning/10 border-2 border-warning/30' 
                : 'bg-success/10 border-2 border-success/30'
            }`}>
              {allergens.length > 0 ? (
                <div className="space-y-2">
                  {allergens.map((allergen) => (
                    <div key={allergen} className="flex items-center gap-2 text-warning font-semibold text-sm">
                      <span>⚠️</span>
                      <span>Contains {allergen}</span>
                    </div>
                  ))}
                </div>
              ) : (
                <p className="text-success font-semibold text-sm">✓ No common allergens detected</p>
              )}
            </div>
          </div>

          {/* Inventory Usage Info */}
          <div className="mb-6">
            <div className="bg-info/10 rounded-xl p-4 border-2 border-info/30">
              <p className="text-info font-semibold text-sm mb-2">💡 Inventory Usage</p>
              {getInventoryUsage().length > 0 ? (
                <div className="space-y-2">
                  {getInventoryUsage().map((usage, i) => (
                    <div key={i} className="flex items-center justify-between text-xs">
                      <div className="text-charcoal/70">
                        {usage.name}: {usage.required}
                        {usage.converted && (
                          <span className="text-charcoal/50 ml-1">— uses {usage.converted} from inventory</span>
                        )}
                      </div>
                      <span className="text-charcoal font-medium">
                        {usage.original} → {usage.remaining}
                      </span>
                    </div>
                  ))}
                </div>
              ) : (
                <p className="text-charcoal/70 text-xs">
                  This recipe will consume ingredients from your pantry. 
                  Items that run out will be automatically added to your shopping list.
                </p>
              )}
            </div>
          </div>

          {/* Error Display */}
          {error && (
            <div className="mb-6">
              <div className="bg-danger/10 rounded-xl p-4 border-2 border-danger/30">
                <p className="text-danger font-semibold text-sm mb-2">❌ Cannot Start Cooking</p>
                <p className="text-charcoal/70 text-xs">{error}</p>
              </div>
            </div>
          )}

          {/* Cooking Blockers Display */}
          {!canStartCooking() && !error && (
            <div className="mb-6">
              <div className="bg-warning/10 rounded-xl p-4 border-2 border-warning/30">
                <p className="text-warning font-semibold text-sm mb-2">⚠️ Cannot Start Cooking</p>
                <p className="text-charcoal/70 text-xs">
                  {getCookingBlockers().join('. ')}
                </p>
              </div>
            </div>
          )}
        </div>

        {/* Footer Buttons */}
        <div className="flex-shrink-0 p-6 border-t border-primary/10 bg-white">
          <div className="flex gap-3">
            <CuteButton 
              variant="outline" 
              className="flex-1" 
              onClick={onClose}
              disabled={loading}
            >
              Close
            </CuteButton>
            <CuteButton 
              variant="primary" 
              className="flex-1" 
              onClick={handleCook} 
              disabled={loading || !canStartCooking()}
            >
              {loading ? 'Starting...' : '🎉 Start Cooking'}
            </CuteButton>
          </div>
        </div>
      </div>
    </div>
  );
}
