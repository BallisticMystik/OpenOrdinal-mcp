/**
 * OpenOrdinals Media Protocols Tests
 * Comprehensive test suite for media protocols functionality
 */

import { describe, it, expect, beforeEach } from 'bun:test';
import { MediaProtocolsManager, createMediaProtocolsManager } from '../src/media-protocols';
import { MetadataManager, createMetadataManager } from '../src/metadata-core';

describe('MediaProtocolsManager', () => {
  let mediaManager: MediaProtocolsManager;
  let metadataManager: MetadataManager;

  beforeEach(() => {
    metadataManager = createMetadataManager();
    mediaManager = createMediaProtocolsManager(metadataManager);
  });

  describe('artist management', () => {
    it('should create artist metadata', () => {
      const artistId = mediaManager.createArtist('Test Artist', 'A test artist');
      
      expect(artistId).toBeDefined();
      expect(artistId).toMatch(/^metadata_\d+_[a-z0-9]+$/);
    });

    it('should get artist by ID', () => {
      const artistId = mediaManager.createArtist('Test Artist', 'A test artist');
      const artist = mediaManager.getArtist(artistId);
      
      expect(artist).toBeDefined();
      expect(artist?.name).toBe('Test Artist');
      expect(artist?.description).toBe('A test artist');
    });

    it('should update artist information', () => {
      const artistId = mediaManager.createArtist('Test Artist');
      const success = mediaManager.updateArtist(artistId, {
        description: 'Updated description'
      });
      
      expect(success).toBe(true);
      
      const artist = mediaManager.getArtist(artistId);
      expect(artist?.description).toBe('Updated description');
    });

    it('should return undefined for non-existent artist', () => {
      const artist = mediaManager.getArtist('non-existent-id');
      expect(artist).toBeUndefined();
    });
  });

  describe('release management', () => {
    it('should create release metadata', () => {
      const releaseId = mediaManager.createRelease('Test Album', 'album');
      
      expect(releaseId).toBeDefined();
      expect(releaseId).toMatch(/^metadata_\d+_[a-z0-9]+$/);
    });

    it('should create release with artists', () => {
      const artistId = mediaManager.createArtist('Test Artist');
      const releaseId = mediaManager.createRelease('Test Album', 'album', [artistId]);
      
      const release = mediaManager.getRelease(releaseId);
      expect(release?.artists).toContain(artistId);
    });

    it('should get release by ID', () => {
      const releaseId = mediaManager.createRelease('Test Album', 'album');
      const release = mediaManager.getRelease(releaseId);
      
      expect(release).toBeDefined();
      expect(release?.title).toBe('Test Album');
      expect(release?.type).toBe('album');
    });

    it('should update release information', () => {
      const releaseId = mediaManager.createRelease('Test Album', 'album');
      const success = mediaManager.updateRelease(releaseId, {
        type: 'single'
      });
      
      expect(success).toBe(true);
      
      const release = mediaManager.getRelease(releaseId);
      expect(release?.type).toBe('single');
    });
  });

  describe('track management', () => {
    it('should create track metadata', () => {
      const trackId = mediaManager.createTrack('Test Track');
      
      expect(trackId).toBeDefined();
      expect(trackId).toMatch(/^metadata_\d+_[a-z0-9]+$/);
    });

    it('should create track with artists and releases', () => {
      const artistId = mediaManager.createArtist('Test Artist');
      const releaseId = mediaManager.createRelease('Test Album', 'album');
      const trackId = mediaManager.createTrack('Test Track', [artistId], [releaseId]);
      
      const track = mediaManager.getTrack(trackId);
      expect(track?.artists).toContain(artistId);
      expect(track?.releases).toContain(releaseId);
    });

    it('should get track by ID', () => {
      const trackId = mediaManager.createTrack('Test Track');
      const track = mediaManager.getTrack(trackId);
      
      expect(track).toBeDefined();
      expect(track?.title).toBe('Test Track');
    });

    it('should update track information', () => {
      const trackId = mediaManager.createTrack('Test Track');
      const success = mediaManager.updateTrack(trackId, {
        title: 'Updated Track'
      });
      
      expect(success).toBe(true);
      
      const track = mediaManager.getTrack(trackId);
      expect(track?.title).toBe('Updated Track');
    });
  });

  describe('media management', () => {
    it('should create media metadata', () => {
      const mediaId = mediaManager.createMedia({ '@id': 'decoder-id' }, 120.5);
      
      expect(mediaId).toBeDefined();
      expect(mediaId).toMatch(/^metadata_\d+_[a-z0-9]+$/);
    });

    it('should get media by ID', () => {
      const mediaId = mediaManager.createMedia({ '@id': 'decoder-id' }, 120.5);
      const media = mediaManager.getMedia(mediaId);
      
      expect(media).toBeDefined();
      expect(media?.duration).toBe(120.5);
      expect(media?.decoder?.['@id']).toBe('decoder-id');
    });

    it('should update media information', () => {
      const mediaId = mediaManager.createMedia({ '@id': 'decoder-id' }, 120.5);
      const success = mediaManager.updateMedia(mediaId, {
        duration: 150.0
      });
      
      expect(success).toBe(true);
      
      const media = mediaManager.getMedia(mediaId);
      expect(media?.duration).toBe(150.0);
    });
  });

  describe('linking operations', () => {
    let artistId: string;
    let releaseId: string;
    let trackId: string;
    let mediaId: string;

    beforeEach(() => {
      artistId = mediaManager.createArtist('Test Artist');
      releaseId = mediaManager.createRelease('Test Album', 'album');
      trackId = mediaManager.createTrack('Test Track');
      mediaId = mediaManager.createMedia({ '@id': 'decoder-id' }, 120.5);
    });

    it('should link track to release', () => {
      const success = mediaManager.linkTrackToRelease(trackId, releaseId);
      
      expect(success).toBe(true);
      
      const track = mediaManager.getTrack(trackId);
      const release = mediaManager.getRelease(releaseId);
      
      expect(track?.releases).toHaveLength(1);
      expect(track?.releases[0]['@id']).toBe(releaseId);
      expect(release?.tracks).toHaveLength(1);
      expect(release?.tracks[0]['@id']).toBe(trackId);
    });

    it('should link track to artist', () => {
      const success = mediaManager.linkTrackToArtist(trackId, artistId);
      
      expect(success).toBe(true);
      
      const track = mediaManager.getTrack(trackId);
      expect(track?.artists).toHaveLength(1);
      expect(track?.artists[0]['@id']).toBe(artistId);
    });

    it('should link media to track', () => {
      const success = mediaManager.linkMediaToTrack(mediaId, trackId);
      
      expect(success).toBe(true);
      
      const track = mediaManager.getTrack(trackId);
      expect(track?.media).toBeDefined();
    });

    it('should return false for invalid links', () => {
      const success = mediaManager.linkTrackToRelease('non-existent', releaseId);
      expect(success).toBe(false);
    });
  });

  describe('media hierarchy', () => {
    let artistId: string;
    let releaseId: string;
    let trackId: string;
    let mediaId: string;

    beforeEach(() => {
      artistId = mediaManager.createArtist('Test Artist');
      releaseId = mediaManager.createRelease('Test Album', 'album', [artistId]);
      trackId = mediaManager.createTrack('Test Track', [artistId]);
      mediaId = mediaManager.createMedia({ '@id': 'decoder-id' }, 120.5);
      
      mediaManager.linkTrackToRelease(trackId, releaseId);
      mediaManager.linkMediaToTrack(mediaId, trackId);
    });

    it('should get media hierarchy for artist', () => {
      const hierarchy = mediaManager.getMediaHierarchy(artistId);
      
      expect(hierarchy).toBeDefined();
      expect(hierarchy?.artist.name).toBe('Test Artist');
      expect(hierarchy?.releases).toHaveLength(1);
      expect(hierarchy?.releases[0].title).toBe('Test Album');
      expect(hierarchy?.releases[0].tracks).toHaveLength(1);
      expect(hierarchy?.releases[0].tracks[0].title).toBe('Test Track');
    });

    it('should return undefined for non-existent artist', () => {
      const hierarchy = mediaManager.getMediaHierarchy('non-existent');
      expect(hierarchy).toBeUndefined();
    });
  });

  describe('media search', () => {
    beforeEach(() => {
      const artistId = mediaManager.createArtist('Test Artist');
      const releaseId = mediaManager.createRelease('Test Album', 'album', [artistId]);
      const trackId = mediaManager.createTrack('Test Track', [artistId]);
      
      mediaManager.linkTrackToRelease(trackId, releaseId);
    });

    it('should search by protocol', () => {
      const results = mediaManager.searchMedia({ protocol: 'artist' });
      expect(results).toHaveLength(1);
    });

    it('should search by artist name', () => {
      const results = mediaManager.searchMedia({ artistName: 'Test' });
      expect(results.length).toBeGreaterThan(0);
    });

    it('should search by release type', () => {
      const results = mediaManager.searchMedia({ releaseType: 'album' });
      expect(results.length).toBeGreaterThan(0);
    });

    it('should search by track title', () => {
      const results = mediaManager.searchMedia({ trackTitle: 'Test' });
      expect(results.length).toBeGreaterThan(0);
    });

    it('should apply pagination', () => {
      const results = mediaManager.searchMedia({ limit: 1, offset: 0 });
      expect(results).toHaveLength(1);
    });
  });

  describe('media statistics', () => {
    beforeEach(() => {
      mediaManager.createArtist('Artist 1');
      mediaManager.createArtist('Artist 2');
      mediaManager.createRelease('Album 1', 'album');
      mediaManager.createRelease('Single 1', 'single');
      mediaManager.createTrack('Track 1');
      mediaManager.createTrack('Track 2');
      mediaManager.createMedia({ '@id': 'decoder-1' }, 120.5);
    });

    it('should get media statistics', () => {
      const stats = mediaManager.getMediaStats();
      
      expect(stats.totalArtists).toBe(2);
      expect(stats.totalReleases).toBe(2);
      expect(stats.totalTracks).toBe(2);
      expect(stats.totalMedia).toBe(1);
      expect(stats.releasesByType.album).toBe(1);
      expect(stats.releasesByType.single).toBe(1);
    });
  });

  describe('media validation', () => {
    let artistId: string;

    beforeEach(() => {
      artistId = mediaManager.createArtist('Test Artist');
    });

    it('should validate correct media hierarchy', () => {
      const releaseId = mediaManager.createRelease('Test Album', 'album', [artistId]);
      const trackId = mediaManager.createTrack('Test Track');
      
      mediaManager.linkTrackToRelease(trackId, releaseId);
      
      const validation = mediaManager.validateMediaHierarchy(artistId);
      expect(validation.valid).toBe(true);
      expect(validation.issues).toHaveLength(0);
    });

    it('should detect validation issues', () => {
      const validation = mediaManager.validateMediaHierarchy('non-existent');
      expect(validation.valid).toBe(false);
      expect(validation.issues).toContain('Artist not found');
    });
  });

  describe('media export', () => {
    let artistId: string;

    beforeEach(() => {
      artistId = mediaManager.createArtist('Test Artist');
      const releaseId = mediaManager.createRelease('Test Album', 'album', [artistId]);
      const trackId = mediaManager.createTrack('Test Track');
      
      mediaManager.linkTrackToRelease(trackId, releaseId);
    });

    it('should export media hierarchy as metadata', () => {
      const metadata = mediaManager.exportMediaHierarchy(artistId);
      
      expect(metadata).toBeDefined();
      expect(metadata.length).toBeGreaterThan(0);
    });

    it('should return empty array for non-existent artist', () => {
      const metadata = mediaManager.exportMediaHierarchy('non-existent');
      expect(metadata).toHaveLength(0);
    });
  });
});
