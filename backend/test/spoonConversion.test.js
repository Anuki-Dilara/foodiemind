// Test ingredient-specific spoon to weight conversions
const { 
  canConvert, 
  convertIngredientToGrams, 
  convertGramsToUnit,
  normalizeIngredientName,
  normalizeUnit,
  getGramsPerTablespoon,
  deductQuantity
} = require('../utils/unitConversion');

console.log('=== Spoon-Based Ingredient Conversion Tests ===\n');

// Test 1: Sugar conversion (from requirements)
console.log('Test 1: Sugar inventory 0.7 kg with 2 tablespoons requirement');
const sugarGramsPerTbsp = getGramsPerTablespoon('sugar');
console.log('Sugar grams per tablespoon:', sugarGramsPerTbsp === 12.5 ? '✓' : '✗');
const sugarRequired = convertIngredientToGrams(2, 'tablespoons', 'sugar');
console.log('2 tablespoons in grams:', sugarRequired === 25 ? '✓' : '✗');
const sugarInv = convertIngredientToGrams(0.7, 'kg', 'sugar');
console.log('0.7 kg in grams:', sugarInv === 700 ? '✓' : '✗');
console.log('Can convert kg to tablespoons for sugar:', canConvert('kg', 'tablespoons', 'sugar') ? '✓' : '✗');
console.log('Sufficient:', sugarInv >= sugarRequired ? '✓' : '✗');
const sugarResult = deductQuantity(0.7, 'kg', 2, 'tablespoons', 'sugar');
console.log('Remaining quantity:', sugarResult.quantity === 0.68 ? '✓' : '✗ (got ' + sugarResult.quantity + ')');
console.log('Remaining unit:', sugarResult.unit === 'kg' ? '✓' : '✗');
console.log('');

// Test 2: Butter conversion (from requirements)
console.log('Test 2: Butter inventory 100 g with 3 tablespoons requirement');
const butterGramsPerTbsp = getGramsPerTablespoon('butter');
console.log('Butter grams per tablespoon:', butterGramsPerTbsp === 14 ? '✓' : '✗');
const butterRequired = convertIngredientToGrams(3, 'tablespoons', 'butter');
console.log('3 tablespoons in grams:', butterRequired === 42 ? '✓' : '✗');
const butterInv = convertIngredientToGrams(100, 'g', 'butter');
console.log('100 g in grams:', butterInv === 100 ? '✓' : '✗');
console.log('Can convert g to tablespoons for butter:', canConvert('g', 'tablespoons', 'butter') ? '✓' : '✗');
console.log('Sufficient:', butterInv >= butterRequired ? '✓' : '✗');
const butterResult = deductQuantity(100, 'g', 3, 'tablespoons', 'butter');
console.log('Remaining quantity:', butterResult.quantity === 58 ? '✓' : '✗');
console.log('Remaining unit:', butterResult.unit === 'g' ? '✓' : '✗');
console.log('');

// Test 3: Honey conversion (from requirements)
console.log('Test 3: Honey inventory 100 g with 2 tablespoons requirement');
const honeyGramsPerTbsp = getGramsPerTablespoon('honey');
console.log('Honey grams per tablespoon:', honeyGramsPerTbsp === 21 ? '✓' : '✗');
const honeyRequired = convertIngredientToGrams(2, 'tablespoons', 'honey');
console.log('2 tablespoons in grams:', honeyRequired === 42 ? '✓' : '✗');
const honeyResult = deductQuantity(100, 'g', 2, 'tablespoons', 'honey');
console.log('Remaining quantity:', honeyResult.quantity === 58 ? '✓' : '✗');
console.log('');

// Test 4: Salt conversion (from requirements - teaspoons)
console.log('Test 4: Salt inventory 20 g with 0.5 teaspoon requirement');
const saltGramsPerTbsp = getGramsPerTablespoon('salt');
console.log('Salt grams per tablespoon:', saltGramsPerTbsp === 18 ? '✓' : '✗');
const saltRequired = convertIngredientToGrams(0.5, 'teaspoons', 'salt');
console.log('0.5 teaspoon in grams:', saltRequired === 3 ? '✓' : '✗');
const saltResult = deductQuantity(20, 'g', 0.5, 'teaspoons', 'salt');
console.log('Remaining quantity:', saltResult.quantity === 17 ? '✓' : '✗');
console.log('');

// Test 5: Cinnamon conversion (from requirements - teaspoons)
console.log('Test 5: Cinnamon inventory 10 g with 1 teaspoon requirement');
const cinnamonGramsPerTbsp = getGramsPerTablespoon('cinnamon');
console.log('Cinnamon grams per tablespoon:', cinnamonGramsPerTbsp === 7.8 ? '✓' : '✗');
const cinnamonRequired = convertIngredientToGrams(1, 'teaspoons', 'cinnamon');
console.log('1 teaspoon in grams:', Math.round(cinnamonRequired * 10) / 10 === 2.6 ? '✓' : '✗');
const cinnamonResult = deductQuantity(10, 'g', 1, 'teaspoons', 'cinnamon');
console.log('Remaining quantity:', Math.round(cinnamonResult.quantity * 10) / 10 === 7.4 ? '✓' : '✗');
console.log('');

// Test 6: Curry powder from seed data
console.log('Test 6: Curry powder from seed data (2 tablespoons)');
const curryGramsPerTbsp = getGramsPerTablespoon('curry powder');
console.log('Curry powder grams per tablespoon:', curryGramsPerTbsp === 6.3 ? '✓' : '✗');
const curryRequired = convertIngredientToGrams(2, 'tablespoons', 'curry powder');
console.log('2 tablespoons in grams:', Math.round(curryRequired * 10) / 10 === 12.6 ? '✓' : '✗');
console.log('');

// Test 7: Normal unit conversions still work
console.log('Test 7: Normal unit conversions (kg ↔ g, l ↔ ml)');
console.log('Can convert kg to g:', canConvert('kg', 'g') ? '✓' : '✗');
console.log('Can convert l to ml:', canConvert('l', 'ml') ? '✓' : '✗');
console.log('Can convert tablespoons to ml:', canConvert('tablespoons', 'ml') ? '✓' : '✗');
console.log('');

// Test 8: Packets are not converted to pieces
console.log('Test 8: Packets are not converted to pieces');
console.log('Can convert packets to pieces:', canConvert('packets', 'pieces') ? '✗ (should be false)' : '✓');
console.log('');

// Test 9: Unknown ingredient without profile
console.log('Test 9: Unknown ingredient without profile');
try {
  convertIngredientToGrams(2, 'tablespoons', 'unknown_ingredient');
  console.log('✗ Should have thrown error for unknown ingredient');
} catch (e) {
  console.log('✓ Correctly throws error for unknown ingredient:', e.message.includes('not configured'));
}
console.log('');

// Test 10: Unit normalization
console.log('Test 10: Unit normalization');
console.log('tbsp → tablespoons:', normalizeUnit('tbsp') === 'tablespoons' ? '✓' : '✗');
console.log('tsp → teaspoons:', normalizeUnit('tsp') === 'teaspoons' ? '✓' : '✗');
console.log('Tbsp → tablespoons:', normalizeUnit('Tbsp') === 'tablespoons' ? '✓' : '✗');
console.log('');

// Test 11: Ingredient name normalization with aliases
console.log('Test 11: Ingredient name normalization with aliases');
console.log('pepper → black pepper:', normalizeIngredientName('pepper') === 'black pepper' ? '✓' : '✗');
console.log('ground black pepper → black pepper:', normalizeIngredientName('ground black pepper') === 'black pepper' ? '✓' : '✗');
console.log('granulated sugar → sugar:', normalizeIngredientName('granulated sugar') === 'sugar' ? '✓' : '✗');
console.log('chilli powder → chili powder:', normalizeIngredientName('chilli powder') === 'chili powder' ? '✓' : '✗');
console.log('');

// Test 12: Zero quantity handling
console.log('Test 12: Exact quantity consumption (zero handling)');
const exactResult = deductQuantity(42, 'g', 42, 'g', 'butter');
console.log('42g - 42g isEmpty:', exactResult.isEmpty === true ? '✓' : '✗');
console.log('Remaining quantity:', exactResult.quantity === 0 ? '✓' : '✗');
console.log('');

console.log('=== All Spoon Conversion Tests Complete ===');
