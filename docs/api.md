# Open Ordinal API Documentation

The Open Ordinal API provides comprehensive tools for interacting with Bitcoin Ordinal data.

## Initialization

```javascript
// Check if API is available
if (window.ooAPI) {
    console.log("Open Ordinal API initialized.");
} else {
    console.error("Open Ordinal API not found.");
}
```

## Core Functions

### Data Access

```typescript
// Get inscription data
getInscription(inscriptionId?: string, baseUrl?: string): Promise<any>

// Get SAT data
getSatAt(sat: number, index?: number, baseUrl?: string): Promise<any>

// Get SAT page data
getSatPage(sat: number, page?: number, baseUrl?: string): Promise<any>

// Get all SATs
getSatAll(): Promise<any>

// Get metadata
getMetadata(id: string): Promise<Metadata>
```

### Asset Management

```javascript
// Get all assets
const assets = ooAPI.getAssets();
for (let asset of assets) {
    let assetData = await asset.data();
}

// Add an asset
ooAPI.addAsset({
    type: 'image',
    name: 'asset1',
    id: '123',
    onExport: () => {
        return someFunctionOrVariableWithDataURL;
    }
});
```

### Collection Access

```javascript
// Get collections
const collections = ooAPI.getCollections();
for (let collection of collections) {
    let name = collection.name;
    let description = collection.description;
    let traits = collection.collectionTraits;
}
```

### Variants

```javascript
// Get variants
const variants = ooAPI.getVariants();
for (let variant of variants) {
    let exportedVariant = await variant.export();
}
```

## Asset Properties

```typescript
interface Asset {
    id?: string;
    type?: OrdinalType;
    name?: string;
    data?: (() => Promise<any>);
}
```

## Data Loading

### Artist Data

```typescript
// Load artist data
loadData(): Promise<Artist>
```

### Track Data

```typescript
// Load track data
loadData(): Promise<Track>
```

### Release Data

```typescript
// Load release data
loadData(): Promise<Release>
```

## Block Information

```typescript
// Get block info
getBlockInfo(blockIdentifier): Promise<any>

// Get block hash
getBlockHash(blockHeight): Promise<string>

// Get block height
getBlockHeight(blockHash): Promise<number>

// Get block time
getBlockTime(blockIdentifier): Promise<Date>
```

## Parent/Child Relationships

```typescript
// Get parent ordinals
getParentsPage(ordinalId: string, pageNumber: number, pageSize: number): Promise<any>
getParentsAll(ordinalId: string): Promise<any>

// Get child ordinals
getChildrenPage(ordinalId: string, pageNumber: number, pageSize: number): Promise<any>
getChildrenAll(ordinalId: string): Promise<any>
```

## Utility Functions

```typescript
// Get latest data
getLatestId(): Promise<string>
getLatestPath(): Promise<string>

// Check extensions
isOrdinalAPIExtensionsAvailable(): boolean

// Import/fetch latest
importLatest(): Promise<void>
fetchLatest(): Promise<void>

// Caching
cached(): boolean
```

## Example Usage

### Basic Asset Access

```javascript
let ooAPI = window.ooAPI;

// Get all assets
const assets = ooAPI.getAssets();
for (let asset of assets) {
    let assetData = await asset.data();
    console.log(`Asset: ${asset.name}, Data: ${assetData}`);
}
```

### Collection Processing

```javascript
let ooAPI = window.ooAPI;

// Get collections
const collections = ooAPI.getCollections();
for (let collection of collections) {
    console.log(`Collection: ${collection.name}`);
    console.log(`Description: ${collection.description}`);
    console.log(`Traits:`, collection.collectionTraits);
}
```

### Filtered Asset Processing

```javascript
let ooAPI = window.ooAPI;

// Filter assets by name
let filterNames = ['first_asset', 'second_asset'];
let filteredAssets = ooAPI.getAssets().filter(asset => 
    filterNames.includes(asset.name)
);

for(const asset of filteredAssets) {
    let data = await asset.data();
    // Process filtered asset
}
```

## Error Handling

```javascript
try {
    const assets = await ooAPI.getAssets();
    // Process assets
} catch (error) {
    console.error("Error fetching assets:", error);
}
```

## Integration with Other Libraries

The API works seamlessly with:
- Open Ordinal Metadata for structured data
- Open Ordinal Bootstrap for application initialization
- Open Ordinal Stitch for combining multiple inscriptions
