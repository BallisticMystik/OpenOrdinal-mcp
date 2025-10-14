/**
 * OpenOrdinals Stitch - Core Function Tests
 * TDD approach with comprehensive coverage
 */

import { OpenOrdinalStitch, createStitchInstance } from '../src/stitch-core';
import { StitchOptions } from '../src/stitch-types';

// Mock fetch for testing
global.fetch = jest.fn();

describe('OpenOrdinalStitch Core Functions', () => {
  let stitch: OpenOrdinalStitch;
  const mockBaseUrl = 'https://api.openordinals.org';

  beforeEach(() => {
    stitch = new OpenOrdinalStitch(mockBaseUrl, 5000);
    jest.clearAllMocks();
  });

  describe('stitchAsDataUrl', () => {
    it('should stitch parts into data URL', async () => {
      const options: StitchOptions = {
        parts: ['inscription1', 'inscription2'],
        contentType: 'video/mp4'
      };

      // Mock fetch responses
      (global.fetch as jest.Mock)
        .mockResolvedValueOnce({
          ok: true,
          arrayBuffer: () => Promise.resolve(new ArrayBuffer(10))
        })
        .mockResolvedValueOnce({
          ok: true,
          arrayBuffer: () => Promise.resolve(new ArrayBuffer(10))
        });

      const result = await stitch.stitchAsDataUrl(options);
      
      expect(result).toMatch(/^data:video\/mp4;base64,/);
      expect(global.fetch).toHaveBeenCalledTimes(2);
    });

    it('should return undefined on error', async () => {
      const options: StitchOptions = {
        parts: ['invalid_inscription'],
        contentType: 'video/mp4'
      };

      (global.fetch as jest.Mock).mockResolvedValue({
        ok: false,
        status: 404
      });

      const result = await stitch.stitchAsDataUrl(options);
      expect(result).toBeUndefined();
    });

    it('should handle empty parts array', async () => {
      const options: StitchOptions = {
        parts: [],
        contentType: 'video/mp4'
      };

      const result = await stitch.stitchAsDataUrl(options);
      expect(result).toBeUndefined();
    });
  });

  describe('stitchAsString', () => {
    it('should stitch parts into string', async () => {
      const options: StitchOptions = {
        parts: ['inscription1', 'inscription2'],
        contentType: 'text/plain'
      };

      const mockData = new TextEncoder().encode('Hello World');
      
      (global.fetch as jest.Mock)
        .mockResolvedValueOnce({
          ok: true,
          arrayBuffer: () => Promise.resolve(mockData.buffer)
        })
        .mockResolvedValueOnce({
          ok: true,
          arrayBuffer: () => Promise.resolve(mockData.buffer)
        });

      const result = await stitch.stitchAsString(options);
      
      expect(result).toBe('Hello WorldHello World');
    });

    it('should return undefined on error', async () => {
      const options: StitchOptions = {
        parts: ['invalid_inscription'],
        contentType: 'text/plain'
      };

      (global.fetch as jest.Mock).mockRejectedValue(new Error('Network error'));

      const result = await stitch.stitchAsString(options);
      expect(result).toBeUndefined();
    });
  });

  describe('stitchAsArrayBuffer', () => {
    it('should stitch parts into ArrayBuffer', async () => {
      const options: StitchOptions = {
        parts: ['inscription1', 'inscription2'],
        contentType: 'application/octet-stream'
      };

      const mockData = new ArrayBuffer(10);
      
      (global.fetch as jest.Mock)
        .mockResolvedValueOnce({
          ok: true,
          arrayBuffer: () => Promise.resolve(mockData)
        })
        .mockResolvedValueOnce({
          ok: true,
          arrayBuffer: () => Promise.resolve(mockData)
        });

      const result = await stitch.stitchAsArrayBuffer(options);
      
      expect(result).toBeInstanceOf(ArrayBuffer);
      expect(result!.byteLength).toBe(20); // 10 + 10
    });

    it('should return undefined on error', async () => {
      const options: StitchOptions = {
        parts: ['invalid_inscription'],
        contentType: 'application/octet-stream'
      };

      (global.fetch as jest.Mock).mockRejectedValue(new Error('Network error'));

      const result = await stitch.stitchAsArrayBuffer(options);
      expect(result).toBeUndefined();
    });
  });

  describe('stitchBySat', () => {
    it('should stitch parts by SAT number', async () => {
      const options: StitchOptions = {
        sat: 12345,
        contentType: 'video/mp4'
      };

      // Mock SAT inscriptions response
      (global.fetch as jest.Mock)
        .mockResolvedValueOnce({
          ok: true,
          json: () => Promise.resolve({
            inscriptions: [
              { id: 'inscription1' },
              { id: 'inscription2' }
            ]
          })
        })
        .mockResolvedValueOnce({
          ok: true,
          arrayBuffer: () => Promise.resolve(new ArrayBuffer(10))
        })
        .mockResolvedValueOnce({
          ok: true,
          arrayBuffer: () => Promise.resolve(new ArrayBuffer(10))
        });

      const result = await stitch.stitchAsDataUrl(options);
      
      expect(result).toMatch(/^data:video\/mp4;base64,/);
      expect(global.fetch).toHaveBeenCalledWith(
        `${mockBaseUrl}/sat/12345/inscriptions`,
        { timeout: 5000 }
      );
    });
  });

  describe('stitchByParent', () => {
    it('should stitch parts by parent inscription', async () => {
      const options: StitchOptions = {
        parent: 'parent_inscription_id',
        contentType: 'video/mp4'
      };

      // Mock parent children response
      (global.fetch as jest.Mock)
        .mockResolvedValueOnce({
          ok: true,
          json: () => Promise.resolve({
            children: [
              { id: 'child1' },
              { id: 'child2' }
            ]
          })
        })
        .mockResolvedValueOnce({
          ok: true,
          arrayBuffer: () => Promise.resolve(new ArrayBuffer(10))
        })
        .mockResolvedValueOnce({
          ok: true,
          arrayBuffer: () => Promise.resolve(new ArrayBuffer(10))
        });

      const result = await stitch.stitchAsDataUrl(options);
      
      expect(result).toMatch(/^data:video\/mp4;base64,/);
      expect(global.fetch).toHaveBeenCalledWith(
        `${mockBaseUrl}/inscription/parent_inscription_id/children`,
        { timeout: 5000 }
      );
    });
  });

  describe('stitchByMetadata', () => {
    it('should stitch parts using metadata configuration', async () => {
      const options: StitchOptions = {
        metadata: {
          parts: ['inscription1', 'inscription2'],
          contentType: 'video/mp4'
        }
      };

      (global.fetch as jest.Mock)
        .mockResolvedValueOnce({
          ok: true,
          arrayBuffer: () => Promise.resolve(new ArrayBuffer(10))
        })
        .mockResolvedValueOnce({
          ok: true,
          arrayBuffer: () => Promise.resolve(new ArrayBuffer(10))
        });

      const result = await stitch.stitchAsDataUrl(options);
      
      expect(result).toMatch(/^data:.*;base64,/);
    });
  });

  describe('Error Handling', () => {
    it('should handle network timeouts', async () => {
      const options: StitchOptions = {
        parts: ['inscription1'],
        contentType: 'video/mp4'
      };

      (global.fetch as jest.Mock).mockImplementation(() => 
        new Promise((_, reject) => 
          setTimeout(() => reject(new Error('Timeout')), 100)
        )
      );

      const result = await stitch.stitchAsDataUrl(options);
      expect(result).toBeUndefined();
    });

    it('should handle invalid SAT numbers', async () => {
      const options: StitchOptions = {
        sat: -1,
        contentType: 'video/mp4'
      };

      const result = await stitch.stitchAsDataUrl(options);
      expect(result).toBeUndefined();
    });

    it('should handle missing configuration', async () => {
      const options: StitchOptions = {};

      const result = await stitch.stitchAsDataUrl(options);
      expect(result).toBeUndefined();
    });
  });

  describe('createStitchInstance', () => {
    it('should create instance with default parameters', () => {
      const instance = createStitchInstance();
      expect(instance).toBeInstanceOf(OpenOrdinalStitch);
    });

    it('should create instance with custom parameters', () => {
      const instance = createStitchInstance('https://custom.api.com', 10000);
      expect(instance).toBeInstanceOf(OpenOrdinalStitch);
    });
  });
});
