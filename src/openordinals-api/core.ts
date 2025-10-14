/**
 * OpenOrdinals API Core Functions
 * Core API functions for OpenOrdinals integration
 */

export interface OpenOrdinalsAPI {
  // Core ID and Type Management
  setId(id: string): void;
  getId(): string | undefined;
  setType(type: string): void;
  getType(): string | undefined;
  
  // Metadata Management
  setMetadata(metadata: any): void;
  getMetadata(id?: string): Promise<any>;
  getRequestParams(): any;
  
  // API State Management
  ready(): void;
  isReady(): boolean;
  
  // Block and Network Functions
  getBlockHeight(baseUrl?: string): Promise<number>;
  getBlockHash(blockHeight: number): Promise<string>;
  getBlockTime(blockIdentifier: string | number): Promise<number>;
  getBlockInfo(blockIdentifier: string | number): Promise<any>;
  getLatestId(): Promise<string>;
  getLatestPath(): Promise<string>;
  
  // SAT Functions
  getSatAt(sat: number, index?: number, baseUrl?: string): Promise<any>;
  getSatPage(pageNumber: number, pageSize: number): Promise<any[]>;
  getSatAll(): Promise<any[]>;
  
  // Inscription Functions
  getInscription(inscriptionId?: string, baseUrl?: string): Promise<any>;
  getParentsPage(ordinalId: string, pageNumber: number, pageSize: number): Promise<any[]>;
  getParentsAll(ordinalId: string): Promise<any[]>;
  getChildrenPage(ordinalId: string, pageNumber: number, pageSize: number): Promise<any[]>;
  getChildrenAll(ordinalId: string): Promise<any[]>;
  
  // OOMD Functions
  getOOMD(ordinalId?: string): Promise<any>;
  getAll(): Promise<any>;
  isOrdinalAPIExtensionsAvailable(): boolean;
  getOrdinalApiFromIFrame(iframe: HTMLIFrameElement): Promise<any>;
  importLatest(): Promise<any>;
  fetchLatest(): Promise<any>;
}

export class OpenOrdinalsAPICore implements OpenOrdinalsAPI {
  private _id: string | undefined;
  private _type: string | undefined;
  private _metadata: any;
  private _requestParams: any;
  private _ready: boolean = false;
  private _baseUrl: string = 'https://ordinals.com';

  // Core ID and Type Management
  setId(id: string): void {
    this._id = id;
  }

  getId(): string | undefined {
    return this._id;
  }

  setType(type: string): void {
    this._type = type;
  }

  getType(): string | undefined {
    return this._type;
  }

  // Metadata Management
  setMetadata(metadata: any): void {
    this._metadata = metadata;
  }

  async getMetadata(id?: string): Promise<any> {
    const targetId = id || this._id;
    if (!targetId) {
      throw new Error('No ID provided for metadata retrieval');
    }
    
    try {
      const response = await fetch(`${this._baseUrl}/content/${targetId}`);
      if (!response.ok) {
        throw new Error(`Failed to fetch metadata: ${response.statusText}`);
      }
      return await response.json();
    } catch (error) {
      console.error('Error fetching metadata:', error);
      throw error;
    }
  }

  getRequestParams(): any {
    return this._requestParams;
  }

  // API State Management
  ready(): void {
    this._ready = true;
  }

  isReady(): boolean {
    return this._ready;
  }

  // Block and Network Functions
  async getBlockHeight(baseUrl?: string): Promise<number> {
    const url = baseUrl || this._baseUrl;
    try {
      const response = await fetch(`${url}/blockheight`);
      if (!response.ok) {
        throw new Error(`Failed to fetch block height: ${response.statusText}`);
      }
      return await response.json();
    } catch (error) {
      console.error('Error fetching block height:', error);
      throw error;
    }
  }

  async getBlockHash(blockHeight: number): Promise<string> {
    try {
      const response = await fetch(`${this._baseUrl}/block/${blockHeight}`);
      if (!response.ok) {
        throw new Error(`Failed to fetch block hash: ${response.statusText}`);
      }
      const data = await response.json();
      return data.hash;
    } catch (error) {
      console.error('Error fetching block hash:', error);
      throw error;
    }
  }

  async getBlockTime(blockIdentifier: string | number): Promise<number> {
    try {
      const response = await fetch(`${this._baseUrl}/block/${blockIdentifier}`);
      if (!response.ok) {
        throw new Error(`Failed to fetch block time: ${response.statusText}`);
      }
      const data = await response.json();
      return data.timestamp;
    } catch (error) {
      console.error('Error fetching block time:', error);
      throw error;
    }
  }

  async getBlockInfo(blockIdentifier: string | number): Promise<any> {
    try {
      const response = await fetch(`${this._baseUrl}/block/${blockIdentifier}`);
      if (!response.ok) {
        throw new Error(`Failed to fetch block info: ${response.statusText}`);
      }
      return await response.json();
    } catch (error) {
      console.error('Error fetching block info:', error);
      throw error;
    }
  }

  async getLatestId(): Promise<string> {
    try {
      const response = await fetch(`${this._baseUrl}/latest`);
      if (!response.ok) {
        throw new Error(`Failed to fetch latest ID: ${response.statusText}`);
      }
      const data = await response.json();
      return data.id;
    } catch (error) {
      console.error('Error fetching latest ID:', error);
      throw error;
    }
  }

  async getLatestPath(): Promise<string> {
    try {
      const response = await fetch(`${this._baseUrl}/latest`);
      if (!response.ok) {
        throw new Error(`Failed to fetch latest path: ${response.statusText}`);
      }
      const data = await response.json();
      return data.path;
    } catch (error) {
      console.error('Error fetching latest path:', error);
      throw error;
    }
  }

  // SAT Functions
  async getSatAt(sat: number, index: number = -1, baseUrl?: string): Promise<any> {
    const url = baseUrl || this._baseUrl;
    try {
      const response = await fetch(`${url}/sat/${sat}${index >= 0 ? `/${index}` : ''}`);
      if (!response.ok) {
        throw new Error(`Failed to fetch SAT data: ${response.statusText}`);
      }
      return await response.json();
    } catch (error) {
      console.error('Error fetching SAT data:', error);
      throw error;
    }
  }

  async getSatPage(pageNumber: number, pageSize: number): Promise<any[]> {
    try {
      const response = await fetch(`${this._baseUrl}/sats?page=${pageNumber}&size=${pageSize}`);
      if (!response.ok) {
        throw new Error(`Failed to fetch SAT page: ${response.statusText}`);
      }
      const data = await response.json();
      return data.sats || [];
    } catch (error) {
      console.error('Error fetching SAT page:', error);
      throw error;
    }
  }

  async getSatAll(): Promise<any[]> {
    try {
      const response = await fetch(`${this._baseUrl}/sats`);
      if (!response.ok) {
        throw new Error(`Failed to fetch all SATs: ${response.statusText}`);
      }
      const data = await response.json();
      return data.sats || [];
    } catch (error) {
      console.error('Error fetching all SATs:', error);
      throw error;
    }
  }

  // Inscription Functions
  async getInscription(inscriptionId?: string, baseUrl?: string): Promise<any> {
    const id = inscriptionId || this._id;
    if (!id) {
      throw new Error('No inscription ID provided');
    }
    
    const url = baseUrl || this._baseUrl;
    try {
      const response = await fetch(`${url}/content/${id}`);
      if (!response.ok) {
        throw new Error(`Failed to fetch inscription: ${response.statusText}`);
      }
      return await response.json();
    } catch (error) {
      console.error('Error fetching inscription:', error);
      throw error;
    }
  }

  async getParentsPage(ordinalId: string, pageNumber: number, pageSize: number): Promise<any[]> {
    try {
      const response = await fetch(`${this._baseUrl}/ordinal/${ordinalId}/parents?page=${pageNumber}&size=${pageSize}`);
      if (!response.ok) {
        throw new Error(`Failed to fetch parent ordinals: ${response.statusText}`);
      }
      const data = await response.json();
      return data.parents || [];
    } catch (error) {
      console.error('Error fetching parent ordinals:', error);
      throw error;
    }
  }

  async getParentsAll(ordinalId: string): Promise<any[]> {
    try {
      const response = await fetch(`${this._baseUrl}/ordinal/${ordinalId}/parents`);
      if (!response.ok) {
        throw new Error(`Failed to fetch all parent ordinals: ${response.statusText}`);
      }
      const data = await response.json();
      return data.parents || [];
    } catch (error) {
      console.error('Error fetching all parent ordinals:', error);
      throw error;
    }
  }

  async getChildrenPage(ordinalId: string, pageNumber: number, pageSize: number): Promise<any[]> {
    try {
      const response = await fetch(`${this._baseUrl}/ordinal/${ordinalId}/children?page=${pageNumber}&size=${pageSize}`);
      if (!response.ok) {
        throw new Error(`Failed to fetch child ordinals: ${response.statusText}`);
      }
      const data = await response.json();
      return data.children || [];
    } catch (error) {
      console.error('Error fetching child ordinals:', error);
      throw error;
    }
  }

  async getChildrenAll(ordinalId: string): Promise<any[]> {
    try {
      const response = await fetch(`${this._baseUrl}/ordinal/${ordinalId}/children`);
      if (!response.ok) {
        throw new Error(`Failed to fetch all child ordinals: ${response.statusText}`);
      }
      const data = await response.json();
      return data.children || [];
    } catch (error) {
      console.error('Error fetching all child ordinals:', error);
      throw error;
    }
  }

  // OOMD Functions
  async getOOMD(ordinalId?: string): Promise<any> {
    const id = ordinalId || this._id;
    if (!id) {
      throw new Error('No ordinal ID provided for OOMD');
    }
    
    try {
      const response = await fetch(`${this._baseUrl}/ordinal/${id}/oomd`);
      if (!response.ok) {
        throw new Error(`Failed to fetch OOMD: ${response.statusText}`);
      }
      return await response.json();
    } catch (error) {
      console.error('Error fetching OOMD:', error);
      throw error;
    }
  }

  async getAll(): Promise<any> {
    try {
      const response = await fetch(`${this._baseUrl}/all`);
      if (!response.ok) {
        throw new Error(`Failed to fetch all data: ${response.statusText}`);
      }
      return await response.json();
    } catch (error) {
      console.error('Error fetching all data:', error);
      throw error;
    }
  }

  isOrdinalAPIExtensionsAvailable(): boolean {
    // Check if OpenOrdinals API extensions are available
    return typeof window !== 'undefined' && 
           (window as any).ooAPI !== undefined && 
           (window as any).ooAPI.extensions !== undefined;
  }

  async getOrdinalApiFromIFrame(iframe: HTMLIFrameElement): Promise<any> {
    return new Promise((resolve, reject) => {
      if (!iframe.contentWindow) {
        reject(new Error('Iframe content window not available'));
        return;
      }

      const checkForAPI = () => {
        if ((iframe.contentWindow as any)!.ooAPI) {
          resolve((iframe.contentWindow as any)!.ooAPI);
        } else {
          setTimeout(checkForAPI, 100);
        }
      };

      checkForAPI();
    });
  }

  async importLatest(): Promise<any> {
    try {
      const response = await fetch(`${this._baseUrl}/import/latest`);
      if (!response.ok) {
        throw new Error(`Failed to import latest: ${response.statusText}`);
      }
      return await response.json();
    } catch (error) {
      console.error('Error importing latest:', error);
      throw error;
    }
  }

  async fetchLatest(): Promise<any> {
    try {
      const response = await fetch(`${this._baseUrl}/fetch/latest`);
      if (!response.ok) {
        throw new Error(`Failed to fetch latest: ${response.statusText}`);
      }
      return await response.json();
    } catch (error) {
      console.error('Error fetching latest:', error);
      throw error;
    }
  }

  /**
   * Get the current status of the OpenOrdinals API.
   */
  getStatus(): Record<string, any> {
    return {
      id: this.id,
      type: this.type,
      metadata: this.metadata,
      blockHeight: this.blockHeight,
      blockHash: this.blockHash,
      blockTime: this.blockTime
    };
  }
}

// Global instance
export const ooAPI = new OpenOrdinalsAPICore();

// Make available globally if in browser
if (typeof window !== 'undefined') {
  (window as any).ooAPI = ooAPI;
}
