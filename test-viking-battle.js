/**
 * Test script for Tiny Vikings Battle System
 * Demonstrates how to use actual metadata traits
 */

// Import the battle functions
import { getVikingForBattle, matchTools, calculateBattle, startVikingBattle } from './viking-battle-dropin.js';

// Mock the Open Ordinal API functions
async function getOrdinalMetadata(inscriptionId, protocol) {
  // This would normally call the actual Open Ordinal API
  // For testing, return the actual Tiny Vikings metadata
  return {
    protocol: protocol,
    name: 'Tiny Vikings',
    description: 'A collection of Viking-themed ordinals',
    totalCount: 1000,
    attributes: {
      Helmet: ['Horned', 'Plain', 'Crown'],
      Weapon: ['Axe', 'Sword', 'Shield'],
      Background: ['Snow', 'Forest', 'Mountain']
    }
  };
}

// Test the battle system
async function testVikingBattle() {
  try {
    console.log('🎮 Testing Tiny Vikings Battle System');
    console.log('=====================================');
    
    // Test with actual Tiny Vikings inscription
    const vikingId = '593fd1908cf7167167ceae66fe4575063d1effa593e13f697f990d48d9bef33ai160';
    
    // Player's available tools (should match the actual traits)
    const playerTools = ['Axe', 'Sword', 'Shield', 'Hammer', 'Spear'];
    
    console.log(`\n🛡️ Loading Viking: ${vikingId}`);
    console.log(`⚒️ Player tools: ${playerTools.join(', ')}`);
    
    // Start the battle
    const battle = await startVikingBattle(vikingId, playerTools);
    
    console.log('\n📊 BATTLE SUMMARY:');
    console.log('==================');
    console.log(`Viking Traits:`, battle.viking.traits);
    console.log(`Matched Player Tool: ${battle.playerWeapon}`);
    console.log(`Battle Outcome: ${battle.result.outcome}`);
    console.log(`Viking Strength: ${battle.result.traitStrength}`);
    console.log(`Player Strength: ${battle.result.playerStrength}`);
    console.log(`Damage Dealt: ${battle.result.damage}`);
    console.log(`Viking Health: ${battle.result.vikingHealth}%`);
    console.log(`Player Health: ${battle.result.playerHealth}%`);
    
    return battle;
    
  } catch (error) {
    console.error('❌ Test failed:', error);
  }
}

// Run the test
testVikingBattle();
