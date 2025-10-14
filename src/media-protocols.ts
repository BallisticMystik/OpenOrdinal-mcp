/**
 * OpenOrdinals Media Protocols
 * Implementation of artist, release, track, and media metadata protocols
 */

import { 
  Artist, 
  Release, 
  Track, 
  Media, 
  Metadata, 
  MetadataManager,
  MetadataOptions,
  Link,
  Linked
} from './metadata-core';
import { MetadataSearchOptions } from './metadata-types';

export interface MediaSearchOptions extends MetadataSearchOptions {
  artistName?: string;
  releaseType?: string;
  trackTitle?: string;
  mediaDuration?: number;
}

export interface MediaHierarchy {
  artist: Artist;
  releases: (Release & { tracks: (Track & { media?: Media })[] })[];
}

export interface MediaStats {
  totalArtists: number;
  totalReleases: number;
  totalTracks: number;
  totalMedia: number;
  artistsByType: { [type: string]: number };
  releasesByType: { [type: string]: number };
}

/**
 * Media Protocols Manager Class
 * Handles all media-related metadata operations
 */
export class MediaProtocolsManager {
  private metadataManager: MetadataManager;
  private mediaStore: Map<string, any> = new Map();

  constructor(metadataManager: MetadataManager) {
    this.metadataManager = metadataManager;
  }

  /**
   * Create artist metadata
   */
  createArtist(name: string, description?: string): string {
    const artistData: Artist = {
      name,
      description,
      releases: []
    };

    const metadata = this.metadataManager.createMetadata({
      protocol: 'artist',
      data: artistData
    });

    this.mediaStore.set(metadata.id!, { type: 'artist', data: artistData });
    return metadata.id!;
  }

  /**
   * Get artist by ID
   */
  getArtist(artistId: string): Artist | undefined {
    const stored = this.mediaStore.get(artistId);
    return stored?.type === 'artist' ? stored.data : undefined;
  }

  /**
   * Update artist information
   */
  updateArtist(artistId: string, updates: Partial<Artist>): boolean {
    const stored = this.mediaStore.get(artistId);
    if (!stored || stored.type !== 'artist') return false;

    const updated = { ...stored.data, ...updates };
    stored.data = updated;
    this.mediaStore.set(artistId, stored);

    // Update metadata
    this.metadataManager.setMetadataProperty(artistId, 'artist', updated);
    return true;
  }

  /**
   * Create release metadata
   */
  createRelease(
    title: string, 
    type: string, 
    artists?: (string | Linked<Artist>)[], 
    cover?: Link
  ): string {
    const releaseData: Release = {
      title,
      type,
      artists: artists || [],
      cover,
      tracks: []
    };

    const metadata = this.metadataManager.createMetadata({
      protocol: 'release',
      data: releaseData
    });

    this.mediaStore.set(metadata.id!, { type: 'release', data: releaseData });
    return metadata.id!;
  }

  /**
   * Get release by ID
   */
  getRelease(releaseId: string): Release | undefined {
    const stored = this.mediaStore.get(releaseId);
    return stored?.type === 'release' ? stored.data : undefined;
  }

  /**
   * Update release information
   */
  updateRelease(releaseId: string, updates: Partial<Release>): boolean {
    const stored = this.mediaStore.get(releaseId);
    if (!stored || stored.type !== 'release') return false;

    const updated = { ...stored.data, ...updates };
    stored.data = updated;
    this.mediaStore.set(releaseId, stored);

    // Update metadata
    this.metadataManager.setMetadataProperty(releaseId, 'release', updated);
    return true;
  }

  /**
   * Create track metadata
   */
  createTrack(
    title: string, 
    artists?: (string | Linked<Artist>)[], 
    releases?: (string | Linked<Release>)[]
  ): string {
    const trackData: Track = {
      title,
      artists: artists || [],
      releases: releases || []
    };

    const metadata = this.metadataManager.createMetadata({
      protocol: 'track',
      data: trackData
    });

    this.mediaStore.set(metadata.id!, { type: 'track', data: trackData });
    return metadata.id!;
  }

  /**
   * Get track by ID
   */
  getTrack(trackId: string): Track | undefined {
    const stored = this.mediaStore.get(trackId);
    return stored?.type === 'track' ? stored.data : undefined;
  }

  /**
   * Update track information
   */
  updateTrack(trackId: string, updates: Partial<Track>): boolean {
    const stored = this.mediaStore.get(trackId);
    if (!stored || stored.type !== 'track') return false;

    const updated = { ...stored.data, ...updates };
    stored.data = updated;
    this.mediaStore.set(trackId, stored);

    // Update metadata
    this.metadataManager.setMetadataProperty(trackId, 'track', updated);
    return true;
  }

  /**
   * Create media metadata
   */
  createMedia(decoder?: Link, duration?: number): string {
    const mediaData: Media = {
      decoder,
      duration
    };

    const metadata = this.metadataManager.createMetadata({
      protocol: 'media',
      data: mediaData
    });

    this.mediaStore.set(metadata.id!, { type: 'media', data: mediaData });
    return metadata.id!;
  }

  /**
   * Get media by ID
   */
  getMedia(mediaId: string): Media | undefined {
    const stored = this.mediaStore.get(mediaId);
    return stored?.type === 'media' ? stored.data : undefined;
  }

  /**
   * Update media information
   */
  updateMedia(mediaId: string, updates: Partial<Media>): boolean {
    const stored = this.mediaStore.get(mediaId);
    if (!stored || stored.type !== 'media') return false;

    const updated = { ...stored.data, ...updates };
    stored.data = updated;
    this.mediaStore.set(mediaId, stored);

    // Update metadata
    this.metadataManager.setMetadataProperty(mediaId, 'media', updated);
    return true;
  }

  /**
   * Link track to release
   */
  linkTrackToRelease(trackId: string, releaseId: string): boolean {
    const track = this.getTrack(trackId);
    const release = this.getRelease(releaseId);
    
    if (!track || !release) return false;

    // Add track to release
    const trackLink: Linked<Track> = { '@id': trackId };
    if (!release.tracks) release.tracks = [];
    release.tracks.push(trackLink);

    // Add release to track
    const releaseLink: Linked<Release> = { '@id': releaseId };
    if (!track.releases) track.releases = [];
    track.releases.push(releaseLink);

    // Update both
    this.updateTrack(trackId, track);
    this.updateRelease(releaseId, release);
    return true;
  }

  /**
   * Link track to artist
   */
  linkTrackToArtist(trackId: string, artistId: string): boolean {
    const track = this.getTrack(trackId);
    const artist = this.getArtist(artistId);
    
    if (!track || !artist) return false;

    // Add artist to track
    const artistLink: Linked<Artist> = { '@id': artistId };
    if (!track.artists) track.artists = [];
    track.artists.push(artistLink);

    // Add track to artist (through releases)
    this.updateTrack(trackId, track);
    return true;
  }

  /**
   * Link media to track
   */
  linkMediaToTrack(mediaId: string, trackId: string): boolean {
    const media = this.getMedia(mediaId);
    const track = this.getTrack(trackId);
    
    if (!media || !track) return false;

    // Store the relationship
    const trackWithMedia = { ...track, media };
    this.updateTrack(trackId, trackWithMedia);
    return true;
  }

  /**
   * Get media hierarchy for an artist
   */
  getMediaHierarchy(artistId: string): MediaHierarchy | undefined {
    const artist = this.getArtist(artistId);
    if (!artist) return undefined;

    const releases: (Release & { tracks: (Track & { media?: Media })[] })[] = [];

    // Find all releases by this artist
    this.mediaStore.forEach((stored, id) => {
      if (stored.type === 'release') {
        const release = stored.data as Release;
        if (release.artists?.some(a => 
          typeof a === 'string' ? a === artistId : a['@id'] === artistId
        )) {
          const tracks: (Track & { media?: Media })[] = [];
          
          // Get tracks for this release
          release.tracks?.forEach(trackRef => {
            const trackId = typeof trackRef === 'string' ? trackRef : trackRef['@id'];
            const track = this.getTrack(trackId);
            if (track) {
              // Get media for this track
              const media = this.getMediaForTrack(trackId);
              tracks.push({ ...track, media });
            }
          });

          releases.push({ ...release, tracks });
        }
      }
    });

    return { artist, releases };
  }

  /**
   * Search media by criteria
   */
  searchMedia(options: MediaSearchOptions): Metadata[] {
    const results: Metadata[] = [];

    this.mediaStore.forEach((stored, id) => {
      const metadata = this.metadataManager.getMetadata(id);
      if (!metadata) return;

      let matches = true;

      // Filter by type
      if (options.protocol) {
        if (stored.type !== options.protocol) {
          matches = false;
        }
      }

      // Filter by artist name
      if (options.artistName && matches) {
        if (stored.type === 'artist') {
          matches = stored.data.name.toLowerCase().includes(options.artistName.toLowerCase());
        } else if (stored.type === 'release' || stored.type === 'track') {
          matches = stored.data.artists?.some(a => 
            typeof a === 'string' ? a.toLowerCase().includes(options.artistName.toLowerCase()) : false
          ) || false;
        } else {
          matches = false;
        }
      }

      // Filter by release type
      if (options.releaseType && matches && stored.type === 'release') {
        matches = stored.data.type === options.releaseType;
      }

      // Filter by track title
      if (options.trackTitle && matches && stored.type === 'track') {
        matches = stored.data.title.toLowerCase().includes(options.trackTitle.toLowerCase());
      }

      // Filter by media duration
      if (options.mediaDuration && matches && stored.type === 'media') {
        matches = stored.data.duration === options.mediaDuration;
      }

      if (matches) {
        results.push(metadata);
      }
    });

    // Apply pagination
    const offset = options.offset || 0;
    const limit = options.limit || 100;
    return results.slice(offset, offset + limit);
  }

  /**
   * Get media statistics
   */
  getMediaStats(): MediaStats {
    const stats: MediaStats = {
      totalArtists: 0,
      totalReleases: 0,
      totalTracks: 0,
      totalMedia: 0,
      artistsByType: {},
      releasesByType: {}
    };

    this.mediaStore.forEach(stored => {
      switch (stored.type) {
        case 'artist':
          stats.totalArtists++;
          break;
        case 'release':
          stats.totalReleases++;
          if (stored.data.type) {
            stats.releasesByType[stored.data.type] = (stats.releasesByType[stored.data.type] || 0) + 1;
          }
          break;
        case 'track':
          stats.totalTracks++;
          break;
        case 'media':
          stats.totalMedia++;
          break;
      }
    });

    return stats;
  }

  /**
   * Validate media hierarchy
   */
  validateMediaHierarchy(artistId: string): { valid: boolean; issues: string[] } {
    const issues: string[] = [];
    const artist = this.getArtist(artistId);
    
    if (!artist) {
      issues.push('Artist not found');
      return { valid: false, issues };
    }

    // Check for orphaned releases
    this.mediaStore.forEach((stored, id) => {
      if (stored.type === 'release') {
        const release = stored.data as Release;
        if (release.artists?.some(a => 
          typeof a === 'string' ? a === artistId : a['@id'] === artistId
        )) {
          // Check if release has tracks
          if (!release.tracks || release.tracks.length === 0) {
            issues.push(`Release ${id} has no tracks`);
          }

          // Check if tracks exist
          release.tracks?.forEach(trackRef => {
            const trackId = typeof trackRef === 'string' ? trackRef : trackRef['@id'];
            const track = this.getTrack(trackId);
            if (!track) {
              issues.push(`Track ${trackId} referenced in release ${id} not found`);
            }
          });
        }
      }
    });

    return {
      valid: issues.length === 0,
      issues
    };
  }

  /**
   * Export media hierarchy as metadata
   */
  exportMediaHierarchy(artistId: string): Metadata[] {
    const hierarchy = this.getMediaHierarchy(artistId);
    if (!hierarchy) return [];

    const metadata: Metadata[] = [];

    // Export artist
    const artistMetadata = this.metadataManager.getMetadata(artistId);
    if (artistMetadata) metadata.push(artistMetadata);

    // Export releases and tracks
    hierarchy.releases.forEach(release => {
      const releaseMetadata = this.metadataManager.getMetadata(Object.keys(this.mediaStore).find(id => 
        this.mediaStore.get(id)?.type === 'release' && this.mediaStore.get(id)?.data.title === release.title
      )!);
      if (releaseMetadata) metadata.push(releaseMetadata);

      release.tracks.forEach(track => {
        const trackMetadata = this.metadataManager.getMetadata(Object.keys(this.mediaStore).find(id => 
          this.mediaStore.get(id)?.type === 'track' && this.mediaStore.get(id)?.data.title === track.title
        )!);
        if (trackMetadata) metadata.push(trackMetadata);
      });
    });

    return metadata;
  }

  // Private helper methods
  private getMediaForTrack(trackId: string): Media | undefined {
    // Find media linked to this track
    let media: Media | undefined;
    this.mediaStore.forEach(stored => {
      if (stored.type === 'media' && stored.data.trackId === trackId) {
        media = stored.data;
      }
    });
    return media;
  }
}

/**
 * Factory function to create MediaProtocolsManager
 */
export function createMediaProtocolsManager(metadataManager: MetadataManager): MediaProtocolsManager {
  return new MediaProtocolsManager(metadataManager);
}
