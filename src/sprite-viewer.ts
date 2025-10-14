/**
 * Sprite Viewer Component
 * Real-time sprite display and animation playback
 */

export interface SpriteData {
  filename: string;
  width: number;
  height: number;
  frames: number;
  data: string; // Base64 or data URL
  layers?: SpriteLayer[];
}

export interface SpriteLayer {
  name: string;
  visible: boolean;
  opacity: number;
  data: string;
}

export interface AnimationControls {
  play: () => void;
  pause: () => void;
  stop: () => void;
  nextFrame: () => void;
  prevFrame: () => void;
  setFrameRate: (fps: number) => void;
  setLoop: (loop: boolean) => void;
  goToFrame: (frame: number) => void;
}

export class SpriteViewer {
  private canvas: HTMLCanvasElement;
  private ctx: CanvasRenderingContext2D;
  private currentSprite: SpriteData | null = null;
  private currentFrame: number = 0;
  private isPlaying: boolean = false;
  private frameRate: number = 10; // FPS
  private loop: boolean = true;
  private zoom: number = 1;
  private panX: number = 0;
  private panY: number = 0;
  private animationId: number | null = null;
  private lastFrameTime: number = 0;

  constructor(canvas: HTMLCanvasElement) {
    this.canvas = canvas;
    this.ctx = canvas.getContext('2d')!;
    this.setupEventListeners();
  }

  /**
   * Load sprite data
   */
  async loadSprite(spriteData: SpriteData): Promise<void> {
    this.currentSprite = spriteData;
    this.currentFrame = 0;
    this.stop();
    this.render();
  }

  /**
   * Load sprite from file
   */
  async loadSpriteFromFile(filename: string): Promise<void> {
    try {
      // In a real implementation, you'd fetch the sprite data from the server
      const response = await fetch(`/api/sprites/${filename}`);
      const spriteData = await response.json();
      await this.loadSprite(spriteData);
    } catch (error) {
      console.error('Failed to load sprite:', error);
      throw new Error(`Failed to load sprite: ${filename}`);
    }
  }

  /**
   * Play animation
   */
  play(): void {
    if (!this.currentSprite || this.isPlaying) return;
    
    this.isPlaying = true;
    this.lastFrameTime = performance.now();
    this.animate();
  }

  /**
   * Pause animation
   */
  pause(): void {
    this.isPlaying = false;
    if (this.animationId) {
      cancelAnimationFrame(this.animationId);
      this.animationId = null;
    }
  }

  /**
   * Stop animation
   */
  stop(): void {
    this.pause();
    this.currentFrame = 0;
    this.render();
  }

  /**
   * Next frame
   */
  nextFrame(): void {
    if (!this.currentSprite) return;
    
    this.currentFrame = (this.currentFrame + 1) % this.currentSprite.frames;
    this.render();
  }

  /**
   * Previous frame
   */
  prevFrame(): void {
    if (!this.currentSprite) return;
    
    this.currentFrame = this.currentFrame === 0 
      ? this.currentSprite.frames - 1 
      : this.currentFrame - 1;
    this.render();
  }

  /**
   * Go to specific frame
   */
  goToFrame(frame: number): void {
    if (!this.currentSprite) return;
    
    this.currentFrame = Math.max(0, Math.min(frame, this.currentSprite.frames - 1));
    this.render();
  }

  /**
   * Set frame rate
   */
  setFrameRate(fps: number): void {
    this.frameRate = Math.max(1, Math.min(60, fps));
  }

  /**
   * Set loop mode
   */
  setLoop(loop: boolean): void {
    this.loop = loop;
  }

  /**
   * Zoom in
   */
  zoomIn(): void {
    this.zoom = Math.min(this.zoom * 1.2, 10);
    this.render();
  }

  /**
   * Zoom out
   */
  zoomOut(): void {
    this.zoom = Math.max(this.zoom / 1.2, 0.1);
    this.render();
  }

  /**
   * Reset zoom
   */
  resetZoom(): void {
    this.zoom = 1;
    this.panX = 0;
    this.panY = 0;
    this.render();
  }

  /**
   * Export sprite
   */
  async exportSprite(format: 'png' | 'gif' | 'json'): Promise<string> {
    if (!this.currentSprite) {
      throw new Error('No sprite loaded');
    }

    switch (format) {
      case 'png':
        return this.canvas.toDataURL('image/png');
      case 'gif':
        // In a real implementation, you'd use a GIF encoder
        return this.canvas.toDataURL('image/gif');
      case 'json':
        return JSON.stringify(this.currentSprite);
      default:
        throw new Error(`Unsupported format: ${format}`);
    }
  }

  /**
   * Get animation controls
   */
  getControls(): AnimationControls {
    return {
      play: () => this.play(),
      pause: () => this.pause(),
      stop: () => this.stop(),
      nextFrame: () => this.nextFrame(),
      prevFrame: () => this.prevFrame(),
      setFrameRate: (fps: number) => this.setFrameRate(fps),
      setLoop: (loop: boolean) => this.setLoop(loop),
      goToFrame: (frame: number) => this.goToFrame(frame)
    };
  }

  /**
   * Get current frame info
   */
  getFrameInfo(): { current: number; total: number; isPlaying: boolean } {
    return {
      current: this.currentFrame,
      total: this.currentSprite?.frames || 0,
      isPlaying: this.isPlaying
    };
  }

  /**
   * Animation loop
   */
  private animate(): void {
    if (!this.isPlaying || !this.currentSprite) return;

    const now = performance.now();
    const deltaTime = now - this.lastFrameTime;
    const frameInterval = 1000 / this.frameRate;

    if (deltaTime >= frameInterval) {
      this.nextFrame();
      this.lastFrameTime = now;
    }

    this.animationId = requestAnimationFrame(() => this.animate());
  }

  /**
   * Render current frame
   */
  private render(): void {
    if (!this.currentSprite) return;

    // Clear canvas
    this.ctx.clearRect(0, 0, this.canvas.width, this.canvas.height);

    // Calculate scaled dimensions
    const scaledWidth = this.currentSprite.width * this.zoom;
    const scaledHeight = this.currentSprite.height * this.zoom;

    // Center the sprite
    const centerX = (this.canvas.width - scaledWidth) / 2 + this.panX;
    const centerY = (this.canvas.height - scaledHeight) / 2 + this.panY;

    // Draw sprite (simplified - in reality you'd draw the actual sprite data)
    this.ctx.fillStyle = '#333';
    this.ctx.fillRect(centerX, centerY, scaledWidth, scaledHeight);

    // Draw frame indicator
    this.ctx.fillStyle = '#fff';
    this.ctx.font = '12px monospace';
    this.ctx.fillText(
      `Frame ${this.currentFrame + 1}/${this.currentSprite.frames}`,
      10, 20
    );
  }

  /**
   * Setup event listeners
   */
  private setupEventListeners(): void {
    // Mouse wheel for zoom
    this.canvas.addEventListener('wheel', (e) => {
      e.preventDefault();
      if (e.deltaY < 0) {
        this.zoomIn();
      } else {
        this.zoomOut();
      }
    });

    // Mouse drag for panning
    let isDragging = false;
    let lastX = 0;
    let lastY = 0;

    this.canvas.addEventListener('mousedown', (e) => {
      isDragging = true;
      lastX = e.clientX;
      lastY = e.clientY;
    });

    this.canvas.addEventListener('mousemove', (e) => {
      if (isDragging) {
        this.panX += e.clientX - lastX;
        this.panY += e.clientY - lastY;
        lastX = e.clientX;
        lastY = e.clientY;
        this.render();
      }
    });

    this.canvas.addEventListener('mouseup', () => {
      isDragging = false;
    });

    // Double click to reset zoom
    this.canvas.addEventListener('dblclick', () => {
      this.resetZoom();
    });
  }
}

/**
 * Create sprite viewer instance
 */
export function createSpriteViewer(canvas: HTMLCanvasElement): SpriteViewer {
  return new SpriteViewer(canvas);
}
