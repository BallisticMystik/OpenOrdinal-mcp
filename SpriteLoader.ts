/**
 * OrdinalSpriteLoader - Integration of OpenOrdinalApi with Game Systems
 * Provides working ordinal sprite loading functionality for game applications
 */

import { SpritePose, SpriteData, SpriteSet, SpriteLoadState } from './types/SpriteLoader';

// OOAPI Bridge Client interface
interface OOAPIBridgeClient {
  getAssets(): Promise<any[]>;
  exportAsset(assetId: string): Promise<string>;
}

// OOAPI interface
interface OOAPI {
  OOAPIBridgeClient: new (iframe: HTMLIFrameElement) => OOAPIBridgeClient;
  OrdinalType: {
    SPRITE: string;
  };
}

declare global {
  interface Window {
    ooAPI?: OOAPI;
  }
}

interface OrdinalConfig {
  maxRetries: number;   // retained for backward compat (unused by new polling)
  retryDelay: number;   // poll interval (ms)
  timeout: number;      // total time window (ms) for polling getAssets/exportAsset
  bridgeScriptId: string;
}

const DEFAULT_ORDINAL_CONFIG: OrdinalConfig = {
  maxRetries: 0,              // not used by the new time-based polling
  retryDelay: 250,            // poll interval
  timeout: 10000,             // total window (10s)
  bridgeScriptId: '3bbeb3898b9c0223d03e6f4fc0227c4308d7eda20a81fb899f2e5d4caf44d358i0'
};

export class OrdinalSpriteLoader {
  private iframeCache = new Map<string, HTMLIFrameElement>();
  private config: OrdinalConfig;

  // Load the OOAPI bridge only once per app lifecycle.
  private static bridgeOnce: Promise<void> | null = null;

  constructor(config: Partial<OrdinalConfig> = {}) {
    this.config = { ...DEFAULT_ORDINAL_CONFIG, ...config };
  }

  async loadSpriteSet(inscriptionId: string, unitId: string): Promise<SpriteSet> {
    console.log(`🎮 Loading ordinal sprite: ${inscriptionId}`);
    const loadStartTime = Date.now();

    try {
      const spriteData = await this.loadSpriteFromOrdinal(inscriptionId);

      const sprites = new Map<SpritePose, SpriteData>();
      sprites.set(SpritePose.IDLE, spriteData);
      sprites.set(SpritePose.ATTACK, spriteData);
      sprites.set(SpritePose.BLOCK, spriteData);

      const loadEndTime = Date.now();
      const totalLoadTime = loadEndTime - loadStartTime;

      return {
        unitId,
        ordinalId: inscriptionId,
        sprites,
        isComplete: true,
        loadStartTime,
        loadEndTime,
        totalLoadTime
      };
    } catch (error) {
      console.error(`❌ Failed to load sprite set for ${inscriptionId}:`, error);
      const fallbackSprite = this.createFallbackSprite(inscriptionId);

      const sprites = new Map<SpritePose, SpriteData>();
      sprites.set(SpritePose.IDLE, fallbackSprite);
      sprites.set(SpritePose.ATTACK, fallbackSprite);
      sprites.set(SpritePose.BLOCK, fallbackSprite);

      const loadEndTime = Date.now();
      const totalLoadTime = loadEndTime - loadStartTime;

      return {
        unitId,
        ordinalId: inscriptionId,
        sprites,
        isComplete: false,
        loadStartTime,
        loadEndTime,
        totalLoadTime
      };
    }
  }

  private async loadSpriteFromOrdinal(inscriptionId: string): Promise<SpriteData> {
    console.log(`📦 Step 1: Creating iframe for ${inscriptionId}`);
    // Wait for the iframe load event reliably (attach listener before setting src)
    const iframeEl = await this.createOrdinalIframe(inscriptionId);
    console.log(`✅ Iframe loaded`);

    console.log(`📦 Step 2: Ensuring OOAPI bridge is loaded once`);
    await this.loadBridgeOnce();
    const api = window.ooAPI;
    if (!api) {
      throw new Error('OOAPI failed to load');
    }
    console.log(`✅ OOAPI available`);

    console.log(`📦 Step 3: Creating bridge client`);
    const client = new api.OOAPIBridgeClient(iframeEl);
    console.log(`✅ Bridge client created`);

    console.log(`📦 Step 4: Getting assets from ordinal (time-based polling)`);
    const assets = await this.pollUntil(
      () => client.getAssets(),
      this.config.timeout,
      this.config.retryDelay
    );
    console.log(`✅ Assets retrieved:`, assets.map(a => a.type));

    // Look for SPRITE assets specifically
    const sprite = assets.find(a => a.type === api.OrdinalType.SPRITE);
    if (!sprite) {
      console.warn(`❌ No SPRITE asset found. Available types: ${assets.map(a => a.type).join(', ')}`);
      throw new Error('No SPRITE asset found in ordinal');
    }
    console.log(`✅ Found SPRITE asset: ${sprite.id}`);

    console.log(`📦 Step 5: Exporting sprite image (time-based polling)`);
    const spriteB64 = await this.pollUntil(
      () => client.exportAsset(sprite.id),
      this.config.timeout,
      this.config.retryDelay
    );
    console.log(`✅ Sprite exported successfully! Data URL length: ${spriteB64.length}`);

    // Note: sprite.data typically includes grid info (cells/rows), but not pixel size.
    // If you need exact width/height, decode the data URL to an Image and read naturalWidth/Height.
    return {
      id: sprite.id,
      pose: SpritePose.IDLE,
      url: spriteB64,
      width: sprite.data?.width || 32,
      height: sprite.data?.height || 32,
      state: SpriteLoadState.LOADED,
      cached: false
    };
  }

  /**
   * Create a hidden iframe and resolve after it fires 'load'.
   * Attaches the 'load' listener BEFORE setting src to avoid race conditions.
   */
  private createOrdinalIframe(inscriptionId: string): Promise<HTMLIFrameElement> {
    return new Promise((resolve) => {
      const iframe = document.createElement('iframe');
      iframe.id = `ordinal-${inscriptionId}`;
      iframe.className = 'hidden-iframe';
      iframe.allow = ''; // nothing required; keep minimal
      iframe.style.cssText = `
        position: absolute;
        width: 1px;
        height: 1px;
        opacity: 0;
        pointer-events: none;
        border: none;
      `;

      iframe.addEventListener('load', () => resolve(iframe), { once: true });
      iframe.src = `https://ordinals.com/content/${inscriptionId}`;

      document.body.appendChild(iframe);
      this.iframeCache.set(inscriptionId, iframe);
    });
  }

  /**
   * Ensure the OOAPI bridge module is loaded only once.
   */
  private loadBridgeOnce(): Promise<void> {
    if (window.ooAPI) return Promise.resolve();
    if (OrdinalSpriteLoader.bridgeOnce) return OrdinalSpriteLoader.bridgeOnce;

    OrdinalSpriteLoader.bridgeOnce = new Promise<void>((resolve, reject) => {
      const s = document.createElement('script');
      s.type = 'module';
      s.src = `https://ordinals.com/content/${this.config.bridgeScriptId}`;
      s.onload = () => resolve();
      s.onerror = () => reject(new Error('Failed to load OOAPI bridge'));
      document.head.appendChild(s);
    });

    return OrdinalSpriteLoader.bridgeOnce;
  }

  /**
   * Time-based polling helper: repeatedly calls fn() until it resolves or timeout elapses.
   */
  private async pollUntil<T>(
    fn: () => Promise<T>,
    timeoutMs: number,
    intervalMs: number
  ): Promise<T> {
    const start = Date.now();
    let lastErr: unknown;

    // eslint-disable-next-line no-constant-condition
    while (true) {
      try {
        return await fn();
      } catch (e) {
        lastErr = e;
      }
      if (Date.now() - start > timeoutMs) {
        throw lastErr ?? new Error('Timed out waiting for operation');
      }
      await new Promise(r => setTimeout(r, intervalMs));
    }
  }

  private createFallbackSprite(inscriptionId: string): SpriteData {
    console.log(`🎨 Creating fallback sprite for ${inscriptionId}`);

    // Simple SVG fallback sprite
    const svgContent = `
      <svg width="32" height="32" xmlns="http://www.w3.org/2000/svg">
        <rect width="32" height="32" fill="#ff6b6b" stroke="#333" stroke-width="1"/>
        <text x="16" y="20" text-anchor="middle" fill="white" font-size="8" font-family="Arial">?</text>
      </svg>
    `;
    const dataUrl = `data:image/svg+xml;base64,${btoa(svgContent)}`;

    return {
      id: `fallback-${inscriptionId}`,
      pose: SpritePose.IDLE,
      url: dataUrl,
      width: 32,
      height: 32,
      state: SpriteLoadState.FALLBACK,
      cached: false
    };
  }

  validateInscriptionId(inscriptionId: string): boolean {
    // Basic validation for inscription ID format (64 hex + 'i' + digits)
    return /^[a-f0-9]{64}i[0-9]+$/i.test(inscriptionId);
  }

  cleanup(): void {
    // Remove all cached iframes
    this.iframeCache.forEach((iframe) => {
      if (document.body.contains(iframe)) {
        document.body.removeChild(iframe);
      }
    });
    this.iframeCache.clear();
  }
}

/*
 * Heads up: if you use a strict Content Security Policy, make sure it allows:
 *   script-src https://ordinals.com
 *   frame-src  https://ordinals.com
 * Otherwise the bridge or iframe handshake will be blocked by the browser.
 */