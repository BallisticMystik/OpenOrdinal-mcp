/**
 * Simple test for Tiny Vikings Battle System
 * Shows how the actual metadata traits are used
 */

// Mock the actual Tiny Vikings metadata
const tinyVikingsMetadata = {
  protocol: 'collection',
  name: 'Tiny Vikings',
  description: 'A collection of Viking-themed ordinals',
  totalCount: 1000,
  attributes: {
    Helmet: ['Horned', 'Plain', 'Crown'],
    Weapon: ['Axe', 'Sword', 'Shield'],
    Background: ['Snow', 'Forest', 'Mountain']
  }
};

// Extract actual Viking traits from metadata
function extractVikingTraits(metadata) {
  const traits = {};
  
  // Extract all available traits from metadata
  if (metadata.attributes) {
    Object.keys(metadata.attributes).forEach(traitType => {
      const traitValues = metadata.attributes[traitType];
      if (Array.isArray(traitValues) && traitValues.length > 0) {
        // Randomly select one trait value for this Viking
        traits[traitType] = traitValues[Math.floor(Math.random() * traitValues.length)];
      }
    });
  }
  
  return traits;
}

// Match player tool with Viking traits
function matchTools(vikingTraits, playerTools) {
  // Get all available trait values from the Viking
  const vikingTraitsList = Object.values(vikingTraits);
  
  // Find the best match from player's available tools
  for (const vikingTrait of vikingTraitsList) {
    if (playerTools.includes(vikingTrait)) {
      return vikingTrait;
    }
  }
  
  // If no exact match, find the best partial match
  for (const playerTool of playerTools) {
    for (const vikingTrait of vikingTraitsList) {
      if (playerTool.toLowerCase().includes(vikingTrait.toLowerCase()) || 
          vikingTrait.toLowerCase().includes(playerTool.toLowerCase())) {
        return playerTool;
      }
    }
  }
  
  return playerTools[0] || 'Unknown';
}

// Calculate trait strength based on Viking attributes
function calculateTraitStrength(traits) {
  let strength = 50; // Base strength
  
  // Add strength based on different trait types
  Object.entries(traits).forEach(([traitType, traitValue]) => {
    switch (traitType.toLowerCase()) {
      case 'weapon':
        strength += getWeaponStrength(traitValue);
        break;
      case 'helmet':
        strength += getHelmetStrength(traitValue);
        break;
      case 'background':
        strength += getBackgroundStrength(traitValue);
        break;
      default:
        strength += 5; // Generic trait bonus
    }
  });
  
  return Math.min(100, Math.max(10, strength));
}

// Get weapon strength values
function getWeaponStrength(weapon) {
  const strengths = {
    'Axe': 20,
    'Sword': 15,
    'Shield': 10,
    'Hammer': 25,
    'Spear': 18,
    'Bow': 12
  };
  return strengths[weapon] || 10;
}

// Get helmet strength values
function getHelmetStrength(helmet) {
  const strengths = {
    'Horned': 15,
    'Plain': 5,
    'Crown': 20,
    'Iron': 18,
    'Gold': 12
  };
  return strengths[helmet] || 5;
}

// Get background strength values
function getBackgroundStrength(background) {
  const strengths = {
    'Snow': 10,
    'Forest': 15,
    'Mountain': 20,
    'Sea': 12,
    'Village': 8
  };
  return strengths[background] || 5;
}

// Test the system
function testBattleSystem() {
  console.log('🎮 Tiny Vikings Battle System Test');
  console.log('==================================');
  
  // Extract traits from actual metadata
  const vikingTraits = extractVikingTraits(tinyVikingsMetadata);
  console.log('\n🛡️ Viking Traits:', vikingTraits);
  
  // Player's available tools (only actual Tiny Vikings traits)
  const playerTools = ['Axe', 'Sword', 'Shield', 'Horned', 'Plain', 'Crown', 'Snow', 'Forest', 'Mountain'];
  console.log('⚒️ Player Tools (Tiny Vikings traits):', playerTools);
  
  // Match tools
  const matchedTool = matchTools(vikingTraits, playerTools);
  console.log('🎯 Matched Tool:', matchedTool);
  
  // Calculate strength
  const vikingStrength = calculateTraitStrength(vikingTraits);
  console.log('💪 Viking Strength:', vikingStrength);
  
  // Show available traits for player tools
  console.log('\n📋 Available Tiny Vikings Traits:');
  console.log('Weapons:', tinyVikingsMetadata.attributes.Weapon);
  console.log('Helmets:', tinyVikingsMetadata.attributes.Helmet);
  console.log('Backgrounds:', tinyVikingsMetadata.attributes.Background);
  
  console.log('\n✅ Battle system ready! Use these actual traits as your player tools.');
}

// Run the test
testBattleSystem();
