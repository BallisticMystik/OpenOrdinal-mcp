/**
 * OpenOrdinals Metadata Types
 * Core TypeScript interfaces for OpenOrdinals Metadata protocols
 * Based on Context7 documentation: /open-ordinal/open-ordinal-metadata
 */

// Base interfaces
export interface Common {
  id?: string;
}

export interface Link {
  '@id': string;
}

export interface Linked<T> {
  '@id': string;
  [key: string]: any;
}

export interface LinkedVisual extends Link {
  '@type'?: string;
}

// Core Metadata Interface
export interface Metadata extends Common {
  static?: boolean;
  bootstrap?: Bootstrap;
  organization?: Organization;
  collection?: Collection;
  attributes?: Attributes;
  artist?: Artist;
  release?: Release;
  track?: Track;
  media?: Media;
  module?: Module;
  publisher?: Publisher;
  author?: Author;
  book?: Book;
  chapter?: Chapter;
  stitch?: Stitch;
  torrent?: Torrent;
  [key: string]: any;
}

// Bootstrap Protocol
export interface Bootstrap {
  mode?: number;
  resources?: { [key: string]: BootstrapResource };
  [key: string]: any;
}

export interface BootstrapResource {
  '@id': string;
  [key: string]: any;
}

// Organization Protocol
export interface Organization {
  name: string;
  description?: string;
  url?: string;
  [key: string]: any;
}

// Collection Protocol
export interface Collection {
  name: string;
  description?: string;
  totalCount?: number;
  url?: string;
  allAttributes?: { [key: string]: (string | number)[] };
  [key: string]: any;
}

// Attributes Protocol
export interface Attributes {
  [name: string]: (string | number)[];
}

// Artist Protocol
export interface Artist {
  name: string;
  description?: string;
  releases?: Linked<Release>[];
  [key: string]: any;
}

// Release Protocol
export interface Release {
  type: "album" | "single" | "ep" | "compilation" | "audiobook" | string;
  title: string;
  cover?: LinkedVisual;
  artists?: (Linked<Artist> | string)[];
  tracks?: Linked<Track>[];
  date?: Date;
  [key: string]: any;
}

// Track Protocol
export interface Track {
  title: string;
  artists?: (Linked<Artist> | string)[];
  releases?: (Linked<Release> | string)[];
  [key: string]: any;
}

// Media Protocol
export interface Media {
  decoder?: Link;
  duration?: number;
  [key: string]: any;
}

// Publisher Protocol
export interface Publisher {
  name: string;
  description?: string;
  url?: string;
  [key: string]: any;
}

// Author Protocol
export interface Author {
  name: string;
  description?: string;
  books?: Linked<Book>[];
  [key: string]: any;
}

// Book Protocol
export interface Book {
  title: string;
  description?: string;
  authors?: (Linked<Author> | string)[];
  publisher?: string | Linked<Publisher>;
  chapters?: Linked<Chapter>[];
  isbn?: string;
  language?: string;
  edition?: number;
  [key: string]: any;
}

// Chapter Protocol
export interface Chapter {
  title: string;
  description?: string;
  order?: number;
  [key: string]: any;
}

// Module Protocol
export interface Module {
  name: string;
  version?: string;
  description?: string;
  [key: string]: any;
}

// Stitch Protocol
export interface Stitch {
  parts?: string[];
  contentType?: string;
  [key: string]: any;
}

// Torrent Protocol
export interface Torrent {
  infoHash: string;
  name?: string;
  [key: string]: any;
}

// Decoder interfaces
export interface DecoderResult {
  audioBuffer?: () => Promise<AudioBuffer>;
  [key: string]: any;
}

export type DecoderFunction = (content: ArrayBuffer, metadata: Object) => Promise<DecoderResult>;

export interface DecoderModule {
  default: DecoderFunction;
}

// Metadata validation result
export interface MetadataValidationResult {
  valid: boolean;
  errors: string[];
  warnings: string[];
}

// Metadata creation options
export interface MetadataOptions {
  protocol: string;
  data: any;
  validate?: boolean;
  namespace?: string;
}

// Metadata search options
export interface MetadataSearchOptions {
  protocol?: string;
  query?: string;
  filters?: { [key: string]: any };
  limit?: number;
  offset?: number;
}

// Metadata export options
export interface MetadataExportOptions {
  format: 'json' | 'xml' | 'yaml';
  includeLinked?: boolean;
  pretty?: boolean;
}
