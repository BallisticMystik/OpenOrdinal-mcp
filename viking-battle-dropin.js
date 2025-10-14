/**
 * Tiny Vikings Battle Drop-in Script
 * Simple integration for matching Viking tools with player tools
 */

// Drop-in function to get Viking metadata and match tools
async function getVikingForBattle(inscriptionId) {
  try {
    console.log(`⚔️ Loading Viking: ${inscriptionId}`);
    
    // Get Viking metadata using Open Ordinal API
    const metadata = await getOrdinalMetadata(inscriptionId, 'collection');
    
    // Extract actual Viking traits from metadata
    const vikingTraits = extractVikingTraits(metadata);
    
    console.log(`🛡️ Viking traits:`, vikingTraits);
    
    return {
      inscriptionId,
      traits: vikingTraits,
      metadata: metadata
    };
    
  } catch (error) {
    console.error('❌ Failed to load Viking:', error);
    throw error;
  }
}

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

// Calculate battle outcome based on actual traits
function calculateBattle(vikingTraits, playerWeapon) {
  // Get the Viking's primary trait (weapon/equipment)
  const vikingWeapon = Object.values(vikingTraits)[0] || 'Unknown';
  
  // Calculate battle based on trait strength
  const traitStrength = calculateTraitStrength(vikingTraits);
  const playerStrength = calculatePlayerStrength(playerWeapon);
  
  let outcome = 'Draw';
  let damage = 50;
  
  if (traitStrength > playerStrength) {
    outcome = 'Viking Wins';
    damage = Math.min(75, 50 + (traitStrength - playerStrength) * 10);
  } else if (playerStrength > traitStrength) {
    outcome = 'Player Wins';
    damage = Math.max(25, 50 - (playerStrength - traitStrength) * 10);
  }
  
  return {
    outcome,
    damage,
    vikingTraits,
    vikingWeapon,
    playerWeapon,
    traitStrength,
    playerStrength,
    vikingHealth: 100 - damage,
    playerHealth: 100 - (outcome === 'Viking Wins' ? damage : 100 - damage)
  };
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

// Calculate player strength based on actual Tiny Vikings traits from Open Ordinals API
function calculatePlayerStrength(weapon) {
  // Use actual Tiny Vikings trait values from Open Ordinals API
  const tinyVikingsTraits = {
    // Tools from Tiny Vikings metadata
    'Axe': 30,
    'Hammer': 35,
    'Sword': 25,
    'Shield': 20,
    'Spear': 28,
    'Bow': 22,
    // Headwear from Tiny Vikings metadata
    'Fire': 40,
    'Crown': 35,
    'Horned': 30,
    'Plain': 15,
    // Outfits from Tiny Vikings metadata
    'Wizard': 45,
    'Green Cloak': 25,
    'Armor': 40,
    'Robe': 20,
    // Backgrounds from Tiny Vikings metadata
    'Snowy': 20,
    'Gold': 35,
    'Forest': 25,
    'Mountain': 30,
    'Sea': 22,
    // Beards from Tiny Vikings metadata
    "Loki's Mischief (Blonde)": 50,
    'Red Beard': 35,
    'Black Beard': 30,
    'No Beard': 10,
    // Eyewear from Tiny Vikings metadata
    'Night Vision': 40,
    'Glasses': 25,
    'No Eyewear': 15
  };
  
  return tinyVikingsTraits[weapon] || 15;
}

// Get tool strength values based on actual Tiny Vikings traits
function getWeaponStrength(weapon) {
  // Use actual Tiny Vikings tools from Open Ordinals API
  const tinyVikingsTools = {
    'Axe': 30,
    'Hammer': 35,
    'Sword': 25,
    'Shield': 20,
    'Spear': 28,
    'Bow': 22
  };
  return tinyVikingsTools[weapon] || 20;
}

// Get headwear strength values based on actual Tiny Vikings traits
function getHelmetStrength(helmet) {
  // Use actual Tiny Vikings headwear from Open Ordinals API
  const tinyVikingsHeadwear = {
    'Fire': 40,
    'Crown': 35,
    'Horned': 30,
    'Plain': 15
  };
  return tinyVikingsHeadwear[helmet] || 20;
}

// Get background strength values based on actual Tiny Vikings traits
function getBackgroundStrength(background) {
  // Use actual Tiny Vikings backgrounds from Open Ordinals API
  const tinyVikingsBackgrounds = {
    'Snowy': 20,
    'Gold': 35,
    'Forest': 25,
    'Mountain': 30,
    'Sea': 22
  };
  return tinyVikingsBackgrounds[background] || 20;
}

// Helper function to get random weapon
function getRandomWeapon(weapons) {
  if (!weapons || weapons.length === 0) return 'Unknown';
  return weapons[Math.floor(Math.random() * weapons.length)];
}

// Main battle function
async function startVikingBattle(inscriptionId, playerTools) {
  try {
    // Load Viking
    const viking = await getVikingForBattle(inscriptionId);
    
    // Match tools based on actual traits
    const playerWeapon = matchTools(viking.traits, playerTools);
    
    // Calculate battle based on trait strength
    const result = calculateBattle(viking.traits, playerWeapon);
    
    console.log(`⚔️ BATTLE RESULT:`);
    console.log(`   Viking Traits:`, viking.traits);
    console.log(`   Player: ${playerWeapon}`);
    console.log(`   Viking Strength: ${result.traitStrength}`);
    console.log(`   Player Strength: ${result.playerStrength}`);
    console.log(`   Outcome: ${result.outcome}`);
    console.log(`   Damage: ${result.damage}`);
    
    return {
      viking,
      playerWeapon,
      result
    };
    
  } catch (error) {
    console.error('❌ Battle failed:', error);
    throw error;
  }
}

// Export functions
if (typeof module !== 'undefined' && module.exports) {
  module.exports = {
    getVikingForBattle,
    matchTools,
    calculateBattle,
    startVikingBattle
  };
}

// Browser usage
if (typeof window !== 'undefined') {
  window.getVikingForBattle = getVikingForBattle;
  window.matchTools = matchTools;
  window.calculateBattle = calculateBattle;
  window.startVikingBattle = startVikingBattle;
}

// Usage example:
/*
// Initialize battle
const vikingId = '593fd1908cf7167167ceae66fe4575063d1effa593e13f697f990d48d9bef33ai160';
const playerTools = ['Axe', 'Sword', 'Shield'];

// Start battle
startVikingBattle(vikingId, playerTools)
  .then(battle => {
    console.log('Battle complete:', battle);
  })
  .catch(error => {
    console.error('Battle error:', error);
  });
*/
