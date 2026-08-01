import { useState, useEffect } from 'react';
import CuteButton from './CuteButton';
import API from '../utils/api';

export default function CookRecipeModal({ isOpen, onClose, recipe, onConfirm }) {
  const [loading, setLoading] = useState(false);
  const [inventory, setInventory] = useState([]);

  useEffect(() => {
    if (isOpen) {
      API.get('/inventory')
        .then((res) => setInventory(res.data.items || []))
        .catch(() => setInventory([]));
    }
  }, [isOpen]);

  if (!isOpen || !recipe) return null;

  const handleCook = async () => {
    setLoading(true);
    try {
      await onConfirm(recipe);
      onClose();
    } finally {
      setLoading(false);
    }
  };

  const checkIngredientAvailability = (ingredientName) => {
    const lowerIngName = ingredientName.toLowerCase();
    return inventory.some((item) => 
      item.name.toLowerCase() === lowerIngName && item.quantity > 0
    );
  };

  const getIngredientStatus = (ingredientName) => {
    const lowerIngName = ingredientName.toLowerCase();
    const matchingItem = inventory.find((item) => 
      item.name.toLowerCase() === lowerIngName
    );
    
    if (matchingItem && matchingItem.quantity > 0) {
      return { available: true, item: matchingItem };
    }
    return { available: false, item: null };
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
              {recipe.ingredients?.map((ing, i) => {
                const status = getIngredientStatus(ing.name);
                return (
                  <div 
                    key={i} 
                    className="flex items-center justify-between p-3 bg-white rounded-lg border-2 transition-all"
                    style={{ 
                      borderColor: status.available ? '#6BCB77' : '#FF6B6B',
                      backgroundColor: status.available ? 'rgba(107, 203, 119, 0.05)' : 'rgba(255, 107, 107, 0.05)'
                    }}
                  >
                    <div className="flex items-center gap-3">
                      <span className="text-lg">
                        {status.available ? '✅' : '❌'}
                      </span>
                      <div>
                        <p className="font-semibold text-charcoal text-sm">{ing.name}</p>
                        <p className="text-xs text-charcoal/60">{ing.quantity} {ing.unit}</p>
                      </div>
                    </div>
                    <span 
                      className={`text-xs font-bold px-2 py-1 rounded-full ${
                        status.available 
                          ? 'bg-success/20 text-success' 
                          : 'bg-danger/20 text-danger'
                      }`}
                    >
                      {status.available ? 'Available' : 'Missing'}
                    </span>
                  </div>
                );
              })}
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
              <p className="text-charcoal/70 text-xs">
                This recipe will consume ingredients from your pantry. 
                Items that run out will be automatically added to your shopping list.
              </p>
            </div>
          </div>
        </div>

        {/* Footer Buttons */}
        <div className="flex-shrink-0 p-6 border-t border-primary/10 bg-white">
          <div className="flex gap-3">
            <CuteButton 
              variant="outline" 
              className="flex-1" 
              onClick={onClose}
            >
              Close
            </CuteButton>
            <CuteButton 
              variant="primary" 
              className="flex-1" 
              onClick={handleCook} 
              disabled={loading}
            >
              {loading ? 'Cooking...' : '🎉 Start Cooking'}
            </CuteButton>
          </div>
        </div>
      </div>
    </div>
  );
}
