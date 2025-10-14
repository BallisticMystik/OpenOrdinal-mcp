// Minimal Aseprite integration to keep backend running even if Aseprite tooling is absent.

class AsepriteIntegration {
  constructor() {
    this.isAvailable = false;
    this.config = {
      executablePath: process.env.ASEPRITE_PATH || '',
    };
  }

  isAsepriteAvailable() {
    return this.isAvailable;
  }

  getConfig() {
    return this.config;
  }

  async checkAvailability() {
    return {
      content: [
        {
          type: 'text',
          text: this.isAvailable
            ? 'Aseprite is available'
            : 'Aseprite not available (stub integration)'
        }
      ]
    };
  }

  async createVikingSprite(params = {}) {
    const { traits = [], width = 32, height = 32, frames = 4 } = params;
    return {
      content: [
        {
          type: 'text',
          text: `Stub: Would create Viking sprite. Traits: ${traits.join(', ')} | ${width}x${height} | frames=${frames}`
        }
      ]
    };
  }

  async createSpriteFromPrompt(params = {}) {
    const { description = 'Untitled', width = 32, height = 32, frames = 4 } = params;
    return {
      content: [
        {
          type: 'text',
          text: `Stub: Would create sprite from prompt "${description}" | ${width}x${height} | frames=${frames}`
        }
      ]
    };
  }
}

export const asepriteIntegration = new AsepriteIntegration();
export default AsepriteIntegration;


