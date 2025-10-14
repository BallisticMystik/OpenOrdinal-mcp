/**
 * OpenOrdinals Stitch - MCP Handlers Tests
 * Comprehensive testing for MCP tool handlers
 */

import { test, expect, describe, beforeEach, mock } from 'bun:test';
import { StitchMCPHandlers } from '../src/stitch-mcp-tools';

// Mock fetch globally
global.fetch = mock(() => Promise.resolve({
  ok: true,
  json: () => Promise.resolve({}),
  arrayBuffer: () => Promise.resolve(new ArrayBuffer(10))
}));

describe('StitchMCPHandlers', () => {
  let handlers: StitchMCPHandlers;

  beforeEach(() => {
    handlers = new StitchMCPHandlers();
    // Reset mocks
    mock.restore();
  });

  describe('handleStitchDataUrl', () => {
    test('should handle successful data URL stitching', async () => {
      const args = {
        parts: ['inscription1', 'inscription2'],
        contentType: 'video/mp4'
      };

      // Mock the stitch instance
      const mockStitch = {
        stitchAsDataUrl: mock(() => Promise.resolve('data:video/mp4;base64,testdata'))
      };
      
      // Replace the stitch instance in handlers
      (handlers as any).stitch = mockStitch;

      const result = await handlers.handleStitchDataUrl(args);

      expect(result.success).toBe(true);
      expect(result.dataUrl).toBe('data:video/mp4;base64,testdata');
      expect(result.metadata.contentType).toBe('video/mp4');
      expect(result.metadata.method).toBe('parts');
    });

    test('should handle stitching failure', async () => {
      const args = {
        parts: ['invalid_inscription'],
        contentType: 'video/mp4'
      };

      const mockStitch = {
        stitchAsDataUrl: mock(() => Promise.resolve(undefined))
      };
      
      (handlers as any).stitch = mockStitch;

      const result = await handlers.handleStitchDataUrl(args);

      expect(result.success).toBe(false);
      expect(result.error).toBe('Failed to stitch ordinals into data URL');
    });

    test('should handle exceptions', async () => {
      const args = {
        parts: ['inscription1'],
        contentType: 'video/mp4'
      };

      const mockStitch = {
        stitchAsDataUrl: mock(() => Promise.reject(new Error('Network error')))
      };
      
      (handlers as any).stitch = mockStitch;

      const result = await handlers.handleStitchDataUrl(args);

      expect(result.success).toBe(false);
      expect(result.error).toBe('Network error');
    });
  });

  describe('handleStitchString', () => {
    test('should handle successful string stitching', async () => {
      const args = {
        parts: ['inscription1', 'inscription2'],
        contentType: 'text/plain'
      };

      const mockStitch = {
        stitchAsString: mock(() => Promise.resolve('Hello World'))
      };
      
      (handlers as any).stitch = mockStitch;

      const result = await handlers.handleStitchString(args);

      expect(result.success).toBe(true);
      expect(result.data).toBe('Hello World');
      expect(result.metadata.contentType).toBe('text/plain');
      expect(result.metadata.method).toBe('parts');
    });

    test('should handle stitching failure', async () => {
      const args = {
        parts: ['invalid_inscription'],
        contentType: 'text/plain'
      };

      const mockStitch = {
        stitchAsString: mock(() => Promise.resolve(undefined))
      };
      
      (handlers as any).stitch = mockStitch;

      const result = await handlers.handleStitchString(args);

      expect(result.success).toBe(false);
      expect(result.error).toBe('Failed to stitch ordinals into string');
    });
  });

  describe('handleStitchArrayBuffer', () => {
    test('should handle successful ArrayBuffer stitching', async () => {
      const args = {
        parts: ['inscription1', 'inscription2'],
        contentType: 'application/octet-stream'
      };

      const mockBuffer = new ArrayBuffer(10);
      const mockStitch = {
        stitchAsArrayBuffer: mock(() => Promise.resolve(mockBuffer))
      };
      
      (handlers as any).stitch = mockStitch;

      const result = await handlers.handleStitchArrayBuffer(args);

      expect(result.success).toBe(true);
      expect(result.data).toBeDefined();
      expect(result.metadata.contentType).toBe('application/octet-stream');
      expect(result.metadata.method).toBe('parts');
      expect(result.metadata.size).toBe(10);
    });

    test('should handle stitching failure', async () => {
      const args = {
        parts: ['invalid_inscription'],
        contentType: 'application/octet-stream'
      };

      const mockStitch = {
        stitchAsArrayBuffer: mock(() => Promise.resolve(undefined))
      };
      
      (handlers as any).stitch = mockStitch;

      const result = await handlers.handleStitchArrayBuffer(args);

      expect(result.success).toBe(false);
      expect(result.error).toBe('Failed to stitch ordinals into ArrayBuffer');
    });
  });

  describe('handleStitchBySat', () => {
    test('should handle successful SAT-based stitching', async () => {
      const args = {
        sat: 12345,
        contentType: 'video/mp4'
      };

      const mockStitch = {
        stitchAsDataUrl: mock(() => Promise.resolve('data:video/mp4;base64,testdata'))
      };
      
      (handlers as any).stitch = mockStitch;

      const result = await handlers.handleStitchBySat(args);

      expect(result.success).toBe(true);
      expect(result.dataUrl).toBe('data:video/mp4;base64,testdata');
      expect(result.metadata.sat).toBe(12345);
      expect(result.metadata.contentType).toBe('video/mp4');
      expect(result.metadata.method).toBe('sat');
    });

    test('should handle SAT stitching failure', async () => {
      const args = {
        sat: 99999,
        contentType: 'video/mp4'
      };

      const mockStitch = {
        stitchAsDataUrl: mock(() => Promise.resolve(undefined))
      };
      
      (handlers as any).stitch = mockStitch;

      const result = await handlers.handleStitchBySat(args);

      expect(result.success).toBe(false);
      expect(result.error).toBe('Failed to stitch ordinals from SAT 99999');
    });
  });

  describe('handleStitchByParent', () => {
    test('should handle successful parent-based stitching', async () => {
      const args = {
        parent: 'parent_inscription_id',
        contentType: 'video/mp4'
      };

      const mockStitch = {
        stitchAsDataUrl: mock(() => Promise.resolve('data:video/mp4;base64,testdata'))
      };
      
      (handlers as any).stitch = mockStitch;

      const result = await handlers.handleStitchByParent(args);

      expect(result.success).toBe(true);
      expect(result.dataUrl).toBe('data:video/mp4;base64,testdata');
      expect(result.metadata.parent).toBe('parent_inscription_id');
      expect(result.metadata.contentType).toBe('video/mp4');
      expect(result.metadata.method).toBe('parent');
    });

    test('should handle parent stitching failure', async () => {
      const args = {
        parent: 'invalid_parent',
        contentType: 'video/mp4'
      };

      const mockStitch = {
        stitchAsDataUrl: mock(() => Promise.resolve(undefined))
      };
      
      (handlers as any).stitch = mockStitch;

      const result = await handlers.handleStitchByParent(args);

      expect(result.success).toBe(false);
      expect(result.error).toBe('Failed to stitch ordinals from parent invalid_parent');
    });
  });

  describe('handleStitchByMetadata', () => {
    test('should handle successful metadata-based stitching', async () => {
      const args = {
        inscription_id: 'metadata_inscription_id'
      };

      const mockMetadata = {
        stitch: {
          parts: ['part1', 'part2'],
          contentType: 'video/mp4'
        }
      };

      global.fetch = mock(() => Promise.resolve({
        ok: true,
        json: () => Promise.resolve(mockMetadata)
      }));

      const mockStitch = {
        stitchAsDataUrl: mock(() => Promise.resolve('data:video/mp4;base64,testdata'))
      };
      
      (handlers as any).stitch = mockStitch;

      const result = await handlers.handleStitchByMetadata(args);

      expect(result.success).toBe(true);
      expect(result.dataUrl).toBe('data:video/mp4;base64,testdata');
      expect(result.metadata.inscriptionId).toBe('metadata_inscription_id');
      expect(result.metadata.contentType).toBe('video/mp4');
      expect(result.metadata.partsCount).toBe(2);
      expect(result.metadata.method).toBe('metadata');
    });

    test('should handle metadata fetch failure', async () => {
      const args = {
        inscription_id: 'invalid_inscription'
      };

      global.fetch = mock(() => Promise.resolve({
        ok: false,
        status: 404
      }));

      const result = await handlers.handleStitchByMetadata(args);

      expect(result.success).toBe(false);
      expect(result.error).toBe('Failed to fetch metadata for inscription invalid_inscription');
    });

    test('should handle missing stitch metadata', async () => {
      const args = {
        inscription_id: 'inscription_without_stitch_metadata'
      };

      const mockMetadata = {
        other: 'data'
      };

      global.fetch = mock(() => Promise.resolve({
        ok: true,
        json: () => Promise.resolve(mockMetadata)
      }));

      const result = await handlers.handleStitchByMetadata(args);

      expect(result.success).toBe(false);
      expect(result.error).toBe('Inscription does not contain valid stitch metadata');
    });
  });

  describe('Error Handling', () => {
    test('should handle unknown errors gracefully', async () => {
      const args = {
        parts: ['inscription1'],
        contentType: 'video/mp4'
      };

      const mockStitch = {
        stitchAsDataUrl: mock(() => Promise.reject('Unknown error'))
      };
      
      (handlers as any).stitch = mockStitch;

      const result = await handlers.handleStitchDataUrl(args);

      expect(result.success).toBe(false);
      expect(result.error).toBe('Unknown error occurred');
    });
  });
});