/**
 * Test suite for Context7 API integration
 * Using TDD approach - tests first, then implementation
 */

import { describe, it, expect, beforeEach, afterEach, vi } from 'vitest';
import {
  resolveLibraryId,
  getLibraryDocs
} from '../src/context7-functions.js';

// Mock fetch for API calls
global.fetch = vi.fn();

describe('Context7 API Integration', () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  afterEach(() => {
    vi.restoreAllMocks();
  });

  describe('resolve_library_id', () => {
    it('should resolve library names to Context7-compatible IDs', async () => {
      const mockResponse = {
        libraryId: '/bitcoin/bitcoin',
        name: 'bitcoin',
        description: 'Bitcoin Core library'
      };

      (global.fetch as any).mockResolvedValueOnce({
        ok: true,
        json: () => Promise.resolve(mockResponse)
      });

      const result = await resolveLibraryId('bitcoin');
      
      expect(global.fetch).toHaveBeenCalledWith(
        'https://context7.upstash.io/resolve/bitcoin'
      );
      expect(result).toEqual(mockResponse);
    });

    it('should handle API errors gracefully', async () => {
      (global.fetch as any).mockRejectedValueOnce(new Error('Context7 API Error'));

      await expect(resolveLibraryId('nonexistent')).rejects.toThrow('Context7 API Error');
    });

    it('should validate library name input', async () => {
      await expect(resolveLibraryId('')).rejects.toThrow('Library name cannot be empty');
    });
  });

  describe('get_library_docs', () => {
    it('should fetch documentation from Context7 service', async () => {
      const mockDocs = {
        libraryId: '/bitcoin/bitcoin',
        topic: 'transactions',
        content: 'Bitcoin transaction documentation...',
        tokens: 5000,
        lastUpdated: '2023-01-01T00:00:00Z'
      };

      (global.fetch as any).mockResolvedValueOnce({
        ok: true,
        json: () => Promise.resolve(mockDocs)
      });

      const result = await getLibraryDocs('/bitcoin/bitcoin', 'transactions', 5000);
      
      expect(global.fetch).toHaveBeenCalledWith(
        'https://context7.upstash.io/docs/bitcoin/bitcoin?tokens=5000&topic=transactions'
      );
      expect(result).toEqual(mockDocs);
    });

    it('should handle documentation API errors', async () => {
      (global.fetch as any).mockRejectedValueOnce(new Error('Documentation API Error'));

      await expect(getLibraryDocs('/bitcoin/bitcoin', 'transactions')).rejects.toThrow('Documentation API Error');
    });

    it('should validate library ID format', async () => {
      await expect(getLibraryDocs('invalid-format', 'transactions')).rejects.toThrow('Invalid library ID format');
    });

    it('should use default values for optional parameters', async () => {
      const mockDocs = {
        libraryId: '/bitcoin/bitcoin',
        content: 'Default documentation...'
      };

      (global.fetch as any).mockResolvedValueOnce({
        ok: true,
        json: () => Promise.resolve(mockDocs)
      });

      const result = await getLibraryDocs('/bitcoin/bitcoin');
      
      expect(global.fetch).toHaveBeenCalledWith(
        'https://context7.upstash.io/docs/bitcoin/bitcoin?tokens=5000'
      );
      expect(result).toEqual(mockDocs);
    });
  });
});

