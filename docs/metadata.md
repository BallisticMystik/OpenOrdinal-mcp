# Open Ordinal Metadata Documentation

The Open Ordinal Metadata (OOMD) library provides standardized metadata protocols for Bitcoin Ordinals.

## Core Concepts

### Metadata Structure

The metadata follows a hierarchical structure with namespacing to prevent property collisions:

```json
{
    "release": {
        "title": "1984 Audiobook",
        "artists": ["Gary Ohwell"],
        "tracks": [
            { "title": "Chapter 1" }
        ]
    },
    "book": {
        "title": "1984",
        "authors": ["George Orwell"]
    }
}
```

### TypeScript Interface

```typescript
interface Metadata {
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
    id?: string;
    [_: string]: any;
}
```

## Protocols

### Collection Protocol

For describing collections of inscribed items:

```typescript
interface Collection {
    name: string;
    description?: string;
    totalCount?: number;
    url?: string;
    allAttributes?: { [_: string]: (string | number)[] };
}
```

Example:
```json
{
    "collection": {
        "name": "Tiny Vikings",
        "description": "Tiny Vikings are the vikings of Bitcoin.",
        "totalCount": 20000,
        "url": "https://tinyvikings.xyz",
        "allAttributes": {
            "Background": ["Snowy", "Gold", "..."],
            "Outfit": ["Green Cloak", "Wizard", "..."],
            "Skin": ["Classic", "..."],
            "Headwear": ["Fire", "..."],
            "Beard": ["Loki's Mischief (Blonde)", "..."],
            "Eyewear": ["Night Vision", "..."],
            "Tool": ["Axe", "..."]
        }
    }
}
```

### Attributes Protocol

For item-specific attributes:

```typescript
interface Attributes {
    [name: string]: (string | number)[];
}
```

### Artist/Release/Track Protocol

For music-related ordinals:

```json
{
    "artist": {
        "name": "Gary Ohwell"
    },
    "release": {
        "title": "1984 Audiobook",
        "type": "audiobook"
    },
    "track": {
        "title": "Chapter 1"
    },
    "media": {
        "duration": 69.68299999999999,
        "decoder": {
            "@id": "6a96a763093b30319ab9f38e5043405c4853e72c86eb1107dbf92f68e64d7cb5i0"
        }
    }
}
```

### Book/Author Protocol

For text-based content:

```json
{
    "author": {
        "name": "George Orwell"
    },
    "book": {
        "title": "1984"
    },
    "chapter": {
        "title": "Chapter 1"
    }
}
```

## Namespacing

To avoid property name collisions between different protocols, use namespacing:

```json
{
    "release": {
        "title": "1984 Audiobook",
        "artists": ["Gary Ohwell"]
    },
    "book": {
        "title": "1984",
        "authors": ["George Orwell"]
    }
}
```

## Static Property

The `static` property indicates that a viewer should not get the latest inscription on the sat number:

```json
{
    "static": true,
    "collection": {
        "name": "Static Collection"
    }
}
```

## Bootstrap Integration

Metadata can include bootstrap configuration:

```json
{
    "bootstrap": {
        "mode": 4,
        "sat": 156280470238361,
        "data": {}
    }
}
```

## Use Cases

1. **NFT Collections** - Use collection and attributes protocols
2. **Music Releases** - Use artist, release, track, and media protocols
3. **Books/Text** - Use author, book, and chapter protocols
4. **Media Files** - Use media protocol with duration and decoder information
5. **Applications** - Use bootstrap and module protocols
