/**
 * Tiny Vikings Battle System
 * Drop-in script for matching Viking tools with player tools in battle
 */

class TinyVikingsBattle {
  constructor() {
    this.ordinalApi = null;
    this.playerTools = [];
    this.vikingMetadata = null;
  }

  /**
   * Initialize the battle system with Open Ordinal API
   */
  async initialize() {
    try {
      // Initialize Open Ordinal API connection
      this.ordinalApi = await this.loadOpenOrdinalAPI();
      console.log('🎮 Tiny Vikings Battle System initialized');
      return true;
    } catch (error) {
      console.error('❌ Failed to initialize battle system:', error);
      return false;
    }
  }

  /**
   * Load a Tiny Viking and get its metadata for battle
   */
  async loadVikingForBattle(inscriptionId) {
    try {
      console.log(`⚔️ Loading Viking for battle: ${inscriptionId}`);
      
      // Get ordinal information
      const ordinalInfo = await this.getOrdinalInfo(inscriptionId);
      
      // Get collection metadata
      const metadata = await this.getOrdinalMetadata(inscriptionId, 'collection');
      
      // Extract Viking attributes
      const vikingAttributes = this.extractVikingAttributes(metadata);
      
      // Store Viking data
      this.vikingMetadata = {
        inscriptionId,
        ordinalInfo,
        attributes: vikingAttributes,
        weapon: vikingAttributes.weapon,
        helmet: vikingAttributes.helmet,
        background: vikingAttributes.background
      };

      console.log(`🛡️ Viking loaded: ${vikingAttributes.weapon} warrior with ${vikingAttributes.helmet} helmet`);
      return this.vikingMetadata;
      
    } catch (error) {
      console.error('❌ Failed to load Viking:', error);
      throw error;
    }
  }

  /**
   * Set player's available tools
   */
  setPlayerTools(tools) {
    this.playerTools = tools;
    console.log(`⚒️ Player tools set: ${tools.join(', ')}`);
  }

  /**
   * Match Viking weapon with player tools and calculate battle outcome
   */
  async matchToolsAndBattle() {
    if (!this.vikingMetadata) {
      throw new Error('No Viking loaded for battle');
    }

    const vikingWeapon = this.vikingMetadata.weapon;
    const playerWeapon = this.findBestMatch(vikingWeapon);
    
    const battleResult = this.calculateBattleOutcome(vikingWeapon, playerWeapon);
    
    console.log(`⚔️ Battle Result:`);
    console.log(`   Viking Weapon: ${vikingWeapon}`);
    console.log(`   Player Weapon: ${playerWeapon}`);
    console.log(`   Outcome: ${battleResult.outcome}`);
    console.log(`   Damage: ${battleResult.damage}`);
    
    return battleResult;
  }

  /**
   * Extract Viking attributes from metadata
   */
  extractVikingAttributes(metadata) {
    const attributes = {
      weapon: this.getRandomAttribute(metadata.attributes.Weapon),
      helmet: this.getRandomAttribute(metadata.attributes.Helmet),
      background: this.getRandomAttribute(metadata.attributes.Background)
    };
    
    return attributes;
  }

  /**
   * Get random attribute from array
   */
  getRandomAttribute(attributeArray) {
    if (!attributeArray || attributeArray.length === 0) {
      return 'Unknown';
    }
    return attributeArray[Math.floor(Math.random() * attributeArray.length)];
  }

  /**
   * Find best matching tool for the player
   */
  findBestMatch(vikingWeapon) {
    const weaponMatches = {
      'Axe': ['Axe', 'Sword', 'Hammer'],
      'Sword': ['Sword', 'Axe', 'Spear'],
      'Shield': ['Shield', 'Sword', 'Axe']
    };

    const possibleMatches = weaponMatches[vikingWeapon] || ['Sword'];
    
    // Find the best match from player's available tools
    for (const match of possibleMatches) {
      if (this.playerTools.includes(match)) {
        return match;
      }
    }
    
    // Fallback to first available tool
    return this.playerTools[0] || 'Fists';
  }

  /**
   * Calculate battle outcome based on weapon match
   */
  calculateBattleOutcome(vikingWeapon, playerWeapon) {
    const weaponAdvantages = {
      'Axe': { beats: ['Sword'], weakTo: ['Shield'] },
      'Sword': { beats: ['Shield'], weakTo: ['Axe'] },
      'Shield': { beats: ['Axe'], weakTo: ['Sword'] }
    };

    const vikingAdvantage = weaponAdvantages[vikingWeapon];
    const playerAdvantage = weaponAdvantages[playerWeapon];

    let outcome = 'Draw';
    let damage = 50;

    if (vikingAdvantage && vikingAdvantage.beats.includes(playerWeapon)) {
      outcome = 'Viking Victory';
      damage = 75;
    } else if (playerAdvantage && playerAdvantage.beats.includes(vikingWeapon)) {
      outcome = 'Player Victory';
      damage = 25;
    }

    return {
      outcome,
      damage,
      vikingWeapon,
      playerWeapon,
      vikingHealth: 100 - damage,
      playerHealth: 100 - (outcome === 'Viking Victory' ? 75 : 25)
    };
  }

  /**
   * Get ordinal information using Open Ordinal API
   */
  async getOrdinalInfo(inscriptionId) {
    // This would call the actual Open Ordinal API
    // For now, return mock data
    return {
      id: inscriptionId,
      number: 160,
      content_type: 'image/png',
      timestamp: new Date().toISOString()
    };
  }

  /**
   * Get ordinal metadata using Open Ordinal API
   */
  async getOrdinalMetadata(inscriptionId, protocol) {
    // This would call the actual Open Ordinal API
    // For now, return mock Tiny Vikings metadata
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

  /**
   * Load Open Ordinal API (placeholder)
   */
  async loadOpenOrdinalAPI() {
    // This would initialize the actual Open Ordinal API
    return {
      getOrdinalInfo: this.getOrdinalInfo.bind(this),
      getOrdinalMetadata: this.getOrdinalMetadata.bind(this)
    };
  }

  /**
   * Get battle summary
   */
  getBattleSummary() {
    if (!this.vikingMetadata) {
      return 'No battle in progress';
    }

    return {
      viking: {
        inscriptionId: this.vikingMetadata.inscriptionId,
        weapon: this.vikingMetadata.weapon,
        helmet: this.vikingMetadata.helmet,
        background: this.vikingMetadata.background
      },
      playerTools: this.playerTools,
      readyForBattle: this.playerTools.length > 0
    };
  }
}

// Drop-in usage example
async function initializeTinyVikingsBattle() {
  const battleSystem = new TinyVikingsBattle();
  
  // Initialize the system
  await battleSystem.initialize();
  
  // Set player's available tools
  battleSystem.setPlayerTools(['Axe', 'Sword', 'Shield', 'Hammer']);
  
  // Load a Viking for battle
  const viking = await battleSystem.loadVikingForBattle('593fd1908cf7167167ceae66fe4575063d1effa593e13f697f990d48d9bef33ai160');
  
  // Match tools and battle
  const result = await battleSystem.matchToolsAndBattle();
  
  // Get battle summary
  const summary = battleSystem.getBattleSummary();
  
  console.log('🎮 Battle System Ready!');
  console.log('📊 Battle Summary:', summary);
  
  return battleSystem;
}

// Export for use
if (typeof module !== 'undefined' && module.exports) {
  module.exports = { TinyVikingsBattle, initializeTinyVikingsBattle };
}

// Auto-initialize if running in browser
if (typeof window !== 'undefined') {
  window.TinyVikingsBattle = TinyVikingsBattle;
  window.initializeTinyVikingsBattle = initializeTinyVikingsBattle;
}
