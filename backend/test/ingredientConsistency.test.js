// Test to verify frontend and backend ingredient conversion profiles are consistent
const fs = require('fs');
const path = require('path');

console.log('=== Ingredient Conversion Profile Consistency Test ===\n');

// Read backend conversion profiles
const backendPath = path.join(__dirname, '../utils/unitConversion.js');
const backendContent = fs.readFileSync(backendPath, 'utf8');

// Extract INGREDIENT_GRAMS_PER_TABLESPOON from backend
const backendMatch = backendContent.match(/const INGREDIENT_GRAMS_PER_TABLESPOON = {([^}]+)}/s);
if (!backendMatch) {
  console.error('Could not find INGREDIENT_GRAMS_PER_TABLESPOON in backend');
  process.exit(1);
}

const backendProfileText = backendMatch[1];
const backendProfile = {};
backendProfileText.split(',').forEach(item => {
  const [key, value] = item.trim().split(':');
  if (key && value) {
    backendProfile[key.trim().replace(/"/g, '')] = parseFloat(value.trim());
  }
});

// Read frontend conversion profiles
const frontendPath = path.join(__dirname, '../../frontend/src/utils/unitConversion.js');
const frontendContent = fs.readFileSync(frontendPath, 'utf8');

// Extract INGREDIENT_GRAMS_PER_TABLESPOON from frontend
const frontendMatch = frontendContent.match(/const INGREDIENT_GRAMS_PER_TABLESPOON = {([^}]+)}/s);
if (!frontendMatch) {
  console.error('Could not find INGREDIENT_GRAMS_PER_TABLESPOON in frontend');
  process.exit(1);
}

const frontendProfileText = frontendMatch[1];
const frontendProfile = {};
frontendProfileText.split(',').forEach(item => {
  const [key, value] = item.trim().split(':');
  if (key && value) {
    frontendProfile[key.trim().replace(/"/g, '')] = parseFloat(value.trim());
  }
});

// Compare profiles
const backendKeys = Object.keys(backendProfile).sort();
const frontendKeys = Object.keys(frontendProfile).sort();

console.log(`Backend profile has ${backendKeys.length} ingredients`);
console.log(`Frontend profile has ${frontendKeys.length} ingredients`);

// Check for missing ingredients in frontend
const missingInFrontend = backendKeys.filter(key => !frontendProfile.hasOwnProperty(key));
if (missingInFrontend.length > 0) {
  console.log('\n❌ Missing in frontend:', missingInFrontend.join(', '));
} else {
  console.log('\n✓ All backend ingredients present in frontend');
}

// Check for missing ingredients in backend
const missingInBackend = frontendKeys.filter(key => !backendProfile.hasOwnProperty(key));
if (missingInBackend.length > 0) {
  console.log('❌ Missing in backend:', missingInBackend.join(', '));
} else {
  console.log('✓ All frontend ingredients present in backend');
}

// Check for value mismatches
const valueMismatches = [];
backendKeys.forEach(key => {
  if (frontendProfile.hasOwnProperty(key)) {
    if (backendProfile[key] !== frontendProfile[key]) {
      valueMismatches.push(`${key}: backend=${backendProfile[key]}, frontend=${frontendProfile[key]}`);
    }
  }
});

if (valueMismatches.length > 0) {
  console.log('\n❌ Value mismatches:');
  valueMismatches.forEach(mismatch => console.log('  -', mismatch));
} else {
  console.log('✓ All ingredient values match');
}

// Extract and compare aliases
const backendAliasMatch = backendContent.match(/const INGREDIENT_ALIASES = {([^}]+)}/s);
const frontendAliasMatch = frontendContent.match(/const INGREDIENT_ALIASES = {([^}]+)}/s);

if (backendAliasMatch && frontendAliasMatch) {
  const backendAliasText = backendAliasMatch[1];
  const frontendAliasText = frontendAliasMatch[1];
  
  const backendAliases = {};
  backendAliasText.split(',').forEach(item => {
    const [key, value] = item.trim().split(':');
    if (key && value) {
      backendAliases[key.trim().replace(/"/g, '')] = value.trim().replace(/"/g, '');
    }
  });
  
  const frontendAliases = {};
  frontendAliasText.split(',').forEach(item => {
    const [key, value] = item.trim().split(':');
    if (key && value) {
      frontendAliases[key.trim().replace(/"/g, '')] = value.trim().replace(/"/g, '');
    }
  });
  
  const backendAliasKeys = Object.keys(backendAliases).sort();
  const frontendAliasKeys = Object.keys(frontendAliases).sort();
  
  console.log(`\nBackend aliases: ${backendAliasKeys.length}`);
  console.log(`Frontend aliases: ${frontendAliasKeys.length}`);
  
  const missingAliasesInFrontend = backendAliasKeys.filter(key => !frontendAliases.hasOwnProperty(key));
  if (missingAliasesInFrontend.length > 0) {
    console.log('❌ Missing aliases in frontend:', missingAliasesInFrontend.join(', '));
  } else {
    console.log('✓ All backend aliases present in frontend');
  }
  
  const aliasMismatches = [];
  backendAliasKeys.forEach(key => {
    if (frontendAliases.hasOwnProperty(key)) {
      if (backendAliases[key] !== frontendAliases[key]) {
        aliasMismatches.push(`${key}: backend=${backendAliases[key]}, frontend=${frontendAliases[key]}`);
      }
    }
  });
  
  if (aliasMismatches.length > 0) {
    console.log('❌ Alias value mismatches:');
    aliasMismatches.forEach(mismatch => console.log('  -', mismatch));
  } else {
    console.log('✓ All alias values match');
  }
}

console.log('\n=== Consistency Test Complete ===');

// Exit with error if there are mismatches
if (missingInFrontend.length > 0 || missingInBackend.length > 0 || valueMismatches.length > 0) {
  process.exit(1);
}
