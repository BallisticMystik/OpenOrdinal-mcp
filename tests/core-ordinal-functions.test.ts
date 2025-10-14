/**
 * Test suite for core ordinal functions
 * Using TDD approach - tests first, then implementation
 */

import { describe, it, expect, beforeEach, afterEach, vi } from 'vitest';
import {
  getOrdinalInfo,
  searchOrdinals,
  getOrdinalMetadata,
  stitchOrdinals,
  bootstrapOrdinal
} from '../src/core-ordinal-functions.js';

// Mock fetch for API calls
global.fetch = vi.fn();

describe('Core Ordinal Functions', () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  afterEach(() => {
    vi.restoreAllMocks();
  });

  describe('get_ordinal_info', () => {
    it('should fetch real ordinal information from ordinals.com API', async () => {
      const mockOrdinalData = {
        id: 'a1b2c3d4e5f6789012345678901234567890123456789012345678901234567890i0',
        number: 12345,
        address: 'bc1p...',
        output_value: 1000,
        sat: 1000000000,
        timestamp: '2023-01-01T00:00:00Z',
        content_type: 'image/png',
        content_length: 1024
      };

      (global.fetch as any).mockResolvedValueOnce({
        ok: true,
        json: () => Promise.resolve(mockOrdinalData)
      });

      // This will be implemented in the actual function
      const result = await getOrdinalInfo('aaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaai0');
      
      expect(global.fetch).toHaveBeenCalledWith(
        'https://ordinals.com/api/inscriptions/aaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaai0'
      );
      expect(result).toEqual(mockOrdinalData);
    });

    it('should handle API errors gracefully', async () => {
      (global.fetch as any).mockRejectedValueOnce(new Error('API Error'));

      await expect(getOrdinalInfo('aaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaai0')).rejects.toThrow('API Error');
    });

    it('should validate inscription ID format', async () => {
      await expect(getOrdinalInfo('invalid-format')).rejects.toThrow('Invalid inscription ID format');
    });
  });

  describe('search_ordinals', () => {
    it('should search ordinals with real API calls', async () => {
      const mockSearchResults = {
        results: [
          { id: '12345i0', content_type: 'image/png' },
          { id: '67890i0', content_type: 'text/plain' }
        ],
        total: 2
      };

      (global.fetch as any).mockResolvedValueOnce({
        ok: true,
        json: () => Promise.resolve(mockSearchResults)
      });

      const result = await searchOrdinals('Bitcoin Frogs', 10);
      
      expect(global.fetch).toHaveBeenCalledWith(
        'https://ordinals.com/api/search?q=Bitcoin%20Frogs&limit=10'
      );
      expect(result).toEqual(mockSearchResults);
    });

    it('should handle search API errors', async () => {
      (global.fetch as any).mockRejectedValueOnce(new Error('Search API Error'));

      await expect(searchOrdinals('test', 5)).rejects.toThrow('Search API Error');
    });
  });

  describe('get_ordinal_metadata', () => {
    it('should fetch real metadata from ordinal inscriptions', async () => {
      const mockMetadata = {
        protocol: 'collection',
        name: 'Bitcoin Frogs',
        description: 'A collection of frog ordinals',
        totalCount: 1000,
        attributes: {
          Background: ['Blue', 'Red', 'Green'],
          Style: ['Classic', 'Modern']
        }
      };

      (global.fetch as any).mockResolvedValueOnce({
        ok: true,
        json: () => Promise.resolve(mockMetadata)
      });

      const result = await getOrdinalMetadata('aaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaai0', 'collection');
      
      expect(global.fetch).toHaveBeenCalledWith(
        'https://ordinals.com/api/inscriptions/aaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaai0/metadata?protocol=collection'
      );
      expect(result).toEqual(mockMetadata);
    });
  });

  describe('stitch_ordinals', () => {
    it('should stitch multiple ordinals together', async () => {
      const mockStitchResult = {
        stitchedId: 'stitched123i0',
        parts: ['part1i0', 'part2i0', 'part3i0'],
        contentType: 'video/mp4',
        totalSize: 3072
      };

      (global.fetch as any).mockResolvedValueOnce({
        ok: true,
        json: () => Promise.resolve(mockStitchResult)
      });

      const result = await stitchOrdinals({
        parts: [
          'aaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaai1',
          'aaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaai2',
          'aaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaai3'
        ],
        contentType: 'video/mp4'
      });
      
      expect(global.fetch).toHaveBeenCalledWith(
        'https://ordinals.com/api/stitch',
        expect.objectContaining({
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            contentType: 'video/mp4',
            parts: [
              'aaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaai1',
              'aaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaai2',
              'aaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaai3'
            ]
          })
        })
      );
      expect(result).toEqual(mockStitchResult);
    });
  });

  describe('bootstrap_ordinal', () => {
    it('should bootstrap ordinal applications', async () => {
      const mockBootstrapResult = {
        appId: 'app123',
        mode: 4,
        sat: 123456789,
        initialized: true,
        resources: {
          config: { inscriptionId: 'configi0' }
        }
      };

      (global.fetch as any).mockResolvedValueOnce({
        ok: true,
        json: () => Promise.resolve(mockBootstrapResult)
      });

      const result = await bootstrapOrdinal({
        mode: 4,
        sat: 123456789,
        data: { title: 'My App', version: '1.0.0' }
      });
      
      expect(global.fetch).toHaveBeenCalledWith(
        'https://ordinals.com/api/bootstrap',
        expect.objectContaining({
          method: 'POST',
          headers: { 'Content-Type': 'application/json' }
        })
      );
      expect(result).toEqual(mockBootstrapResult);
    });
  });
});

