// Simple unit conversion tests
const { 
  normalizeUnit, 
  convertToBase, 
  canConvert, 
  deductQuantity,
  normalizeIngredientName 
} = require('../utils/unitConversion');

console.log('=== Unit Conversion Tests ===\n');

// Test 1: Unit normalization
console.log('Test 1: Unit Normalization');
console.log('L -> l:', normalizeUnit('L') === 'l' ? '✓' : '✗');
console.log('liter -> l:', normalizeUnit('liter') === 'l' ? '✓' : '✗');
console.log('liters -> l:', normalizeUnit('liters') === 'l' ? '✓' : '✗');
console.log('milliliter -> ml:', normalizeUnit('milliliter') === 'ml' ? '✓' : '✗');
console.log('kilogram -> kg:', normalizeUnit('kilogram') === 'kg' ? '✓' : '✗');
console.log('piece -> pieces:', normalizeUnit('piece') === 'pieces' ? '✓' : '✗');
console.log('pc -> pieces:', normalizeUnit('pc') === 'pieces' ? '✓' : '✗');
console.log('');

// Test 2: 1 l milk with 200 ml requirement
console.log('Test 2: 1 l milk with 200 ml requirement');
const test2Inv = convertToBase(1, 'l');
const test2Req = convertToBase(200, 'ml');
console.log('1 l in base ml:', test2Inv.quantity === 1000 ? '✓' : '✗');
console.log('200 ml in base ml:', test2Req.quantity === 200 ? '✓' : '✗');
console.log('Can convert:', canConvert('l', 'ml') ? '✓' : '✗');
console.log('Sufficient:', test2Inv.quantity >= test2Req.quantity ? '✓' : '✗');
const test2Result = deductQuantity(1, 'l', 200, 'ml');
console.log('Remaining quantity:', test2Result.quantity === 0.8 ? '✓' : '✗');
console.log('Remaining unit:', test2Result.unit === 'l' ? '✓' : '✗');
console.log('');

// Test 3: 500 ml milk with 1 l requirement
console.log('Test 3: 500 ml milk with 1 l requirement');
const test3Inv = convertToBase(500, 'ml');
const test3Req = convertToBase(1, 'l');
console.log('500 ml in base ml:', test3Inv.quantity === 500 ? '✓' : '✗');
console.log('1 l in base ml:', test3Req.quantity === 1000 ? '✓' : '✗');
console.log('Sufficient:', test3Inv.quantity >= test3Req.quantity ? '✓' : '✗ (should be false)');
console.log('');

// Test 4: 1 kg rice with 300 g requirement
console.log('Test 4: 1 kg rice with 300 g requirement');
const test4Inv = convertToBase(1, 'kg');
const test4Req = convertToBase(300, 'g');
console.log('1 kg in base mg:', test4Inv.quantity === 1000000 ? '✓' : '✗');
console.log('300 g in base mg:', test4Req.quantity === 300000 ? '✓' : '✗');
console.log('Can convert:', canConvert('kg', 'g') ? '✓' : '✗');
console.log('Sufficient:', test4Inv.quantity >= test4Req.quantity ? '✓' : '✗');
const test4Result = deductQuantity(1, 'kg', 300, 'g');
console.log('Remaining quantity:', test4Result.quantity === 0.7 ? '✓' : '✗');
console.log('Remaining unit:', test4Result.unit === 'kg' ? '✓' : '✗');
console.log('');

// Test 5: 500 g flour with 1000 mg requirement
console.log('Test 5: 500 g flour with 1000 mg requirement');
const test5Inv = convertToBase(500, 'g');
const test5Req = convertToBase(1000, 'mg');
console.log('500 g in base mg:', test5Inv.quantity === 500000 ? '✓' : '✗');
console.log('1000 mg in base mg:', test5Req.quantity === 1000 ? '✓' : '✗');
console.log('Can convert:', canConvert('g', 'mg') ? '✓' : '✗');
console.log('Sufficient:', test5Inv.quantity >= test5Req.quantity ? '✓' : '✗');
const test5Result = deductQuantity(500, 'g', 1000, 'mg');
console.log('Remaining quantity:', test5Result.quantity === 499 ? '✓' : '✗');
console.log('Remaining unit:', test5Result.unit === 'g' ? '✓' : '✗');
console.log('');

// Test 6: 1 packet bread with 4 pieces requirement
console.log('Test 6: 1 packet bread with 4 pieces requirement');
const test6CanConvert = canConvert('packets', 'pieces');
console.log('Can convert packets to pieces:', test6CanConvert);
console.log('Expected: false, Got:', test6CanConvert);
console.log('Test result:', !test6CanConvert ? '✓' : '✗ (should be false)');
console.log('');

// Test 7: 6 pieces eggs with 2 pieces requirement
console.log('Test 7: 6 pieces eggs with 2 pieces requirement');
const test7Inv = convertToBase(6, 'pieces');
const test7Req = convertToBase(2, 'pieces');
console.log('6 pieces in base pieces:', test7Inv.quantity === 6 ? '✓' : '✗');
console.log('2 pieces in base pieces:', test7Req.quantity === 2 ? '✓' : '✗');
console.log('Can convert:', canConvert('pieces', 'pieces') ? '✓' : '✗');
console.log('Sufficient:', test7Inv.quantity >= test7Req.quantity ? '✓' : '✗');
const test7Result = deductQuantity(6, 'pieces', 2, 'pieces');
console.log('Remaining quantity:', test7Result.quantity === 4 ? '✓' : '✗');
console.log('Remaining unit:', test7Result.unit === 'pieces' ? '✓' : '✗');
console.log('');

// Test 8: Ingredient name normalization
console.log('Test 8: Ingredient name normalization');
console.log('Eggs -> egg:', normalizeIngredientName('Eggs') === 'egg' ? '✓' : '✗');
console.log('eggs -> egg:', normalizeIngredientName('eggs') === 'egg' ? '✓' : '✗');
console.log('Milk -> milk:', normalizeIngredientName('Milk') === 'milk' ? '✓' : '✗');
console.log('');

console.log('=== All Tests Complete ===');
