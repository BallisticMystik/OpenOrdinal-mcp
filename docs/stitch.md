# Open Ordinal Stitch Documentation

The Open Ordinal Stitch library allows you to combine multiple Bitcoin Ordinal inscriptions into a single file or data URL.

## Core Concepts

### Stitching Methods

1. **By Inscription IDs** - Stitch specific inscriptions by their IDs
2. **By SAT** - Stitch all inscriptions within a specific SAT
3. **By Parent/Children** - Stitch inscriptions that are children of a parent
4. **By Metadata** - Use metadata configuration for stitching

## Basic Usage

### Import the Library

```javascript
import * as ooST from '/content/<OpenOrdinalStitchInscriptionId>';
```

## Stitching Methods

### 1. Stitch by Inscription IDs

```javascript
var data = await ooST.stitchAsDataUrl({
    parts: [
        "VideoPartInscriptionId01",
        "VideoPartInscriptionId02",
        "VideoPartInscriptionId03",
        "VideoPartInscriptionId04",
        "VideoPartInscriptionId05",
        "VideoPartInscriptionId06"
    ],
    contentType: "video/mp4"
});

let video = document.getElementById("video");
video.setAttribute("src", data);
video.play();
```

### 2. Stitch by SAT

```javascript
var data = await ooST.stitchAsDataUrl({
    sat: SatNumberWherePartsIsLocated,
    contentType: "video/mp4"
});

let video = document.getElementById("video");
video.setAttribute("src", data);
video.play();
```

### 3. Stitch by Parent/Children

```javascript
var data = await ooST.stitchAsDataUrl({
    parent: "ParentInscriptionIdThatHavePartsAsChildren",
    contentType: "video/mp4"
});

let video = document.getElementById("video");
video.setAttribute("src", data);
video.play();
```

### 4. Stitch by Metadata

```javascript
// Uses metadata configuration automatically
var data = await ooST.stitchAsDataUrl();

let video = document.getElementById("video");
video.setAttribute("src", data);
video.play();
```

## Metadata Configuration

### Stitch Metadata

```json
{
    "stitch": {
        "parts": [
            "VideoPartInscriptionId01",
            "VideoPartInscriptionId02",
            "VideoPartInscriptionId03",
            "VideoPartInscriptionId04",
            "VideoPartInscriptionId05",
            "VideoPartInscriptionId06"
        ],
        "contentType": "video/mp4"
    }
}
```

## API Reference

### stitchAsDataUrl()

Stitches the provided options into a data URL for browser use.

```typescript
stitchAsDataUrl(options: StitchOptions): Promise<string | undefined>
```

**Parameters:**
- `options` - StitchOptions object containing stitching configuration

**Returns:**
- Promise that resolves to a data URL string or undefined

### stitchAsString()

Stitches the provided options into a string representation.

```typescript
stitchAsString(options: StitchOptions): Promise<string | undefined>
```

### stitch() (Library)

Stitches multiple files together into a single output file.

```typescript
stitch(options: StitchOptions): Promise<void>
```

## StitchOptions Interface

```typescript
interface StitchOptions {
    parts?: string[];           // Array of inscription IDs
    sat?: number;              // SAT number containing parts
    parent?: string;           // Parent inscription ID
    contentType: string;       // MIME type of the result
}
```

## Complete HTML Examples

### Video Stitching

```html
<!DOCTYPE html>
<html>
    <head>
        <title>Video</title>
    </head>
    <body>
        <video id="video" controls></video>
        <script type="module">
            import * as ooST from '/content/<OpenOrdinalStitchInscriptionId>';

            var data = await ooST.stitchAsDataUrl({
                parts: [
                    "VideoPartInscriptionId01",
                    "VideoPartInscriptionId02",
                    "VideoPartInscriptionId03",
                    "VideoPartInscriptionId04",
                    "VideoPartInscriptionId05",
                    "VideoPartInscriptionId06"
                ],
                contentType: "video/mp4"
            });

            let video = document.getElementById("video");
            video.setAttribute("src", data);
            video.play();
        </script>
    </body>
</html>
```

### Metadata-Based Stitching

```html
<!DOCTYPE html>
<html>
    <head>
        <title>Video</title>
    </head>
    <body>
        <video id="video" controls></video>
        <script type="module">
            import * as ooST from '/content/<OpenOrdinalStitchInscriptionId>';

            var data = await ooST.stitchAsDataUrl();

            let video = document.getElementById("video");
            video.setAttribute("src", data);
            video.play();
        </script>
    </body>
</html>
```

## Command Line Usage

### CLI Stitching

```bash
# Stitch files using CLI
oostitch stitch -input ./test/Video-* -output ./test/Video-Stitched.mp4
```

## Use Cases

### 1. Video Files

Split large video files across multiple inscriptions and stitch them back together:

```javascript
// Metadata configuration
{
    "stitch": {
        "parts": ["part1", "part2", "part3"],
        "contentType": "video/mp4"
    }
}
```

### 2. Audio Files

Combine audio segments:

```javascript
var audioData = await ooST.stitchAsDataUrl({
    parts: ["audio1", "audio2", "audio3"],
    contentType: "audio/mpeg"
});
```

### 3. Document Files

Stitch text or document parts:

```javascript
var documentData = await ooST.stitchAsDataUrl({
    parts: ["chapter1", "chapter2", "chapter3"],
    contentType: "text/plain"
});
```

### 4. Image Files

Combine image parts:

```javascript
var imageData = await ooST.stitchAsDataUrl({
    parts: ["image1", "image2", "image3"],
    contentType: "image/png"
});
```

## Error Handling

```javascript
try {
    var data = await ooST.stitchAsDataUrl(options);
    if (data) {
        // Use the stitched data
        video.setAttribute("src", data);
    } else {
        console.error("Stitching failed");
    }
} catch (error) {
    console.error("Error during stitching:", error);
}
```

## Best Practices

1. **Order Matters** - Ensure inscriptions are in the correct order
2. **Content Type** - Always specify the correct MIME type
3. **Error Handling** - Always check if stitching was successful
4. **Metadata First** - Use metadata configuration when possible
5. **Test Thoroughly** - Test stitching before inscribing to mainnet

## Integration with Other Libraries

The Stitch library works seamlessly with:
- **Open Ordinal Metadata** for configuration
- **Open Ordinal API** for data access
- **Open Ordinal Bootstrap** for application initialization

## Advanced Usage

### Custom Stitching Logic

```javascript
// Custom stitching with error handling
async function customStitch(parts, contentType) {
    try {
        const data = await ooST.stitchAsDataUrl({
            parts: parts,
            contentType: contentType
        });
        
        if (!data) {
            throw new Error("Stitching returned no data");
        }
        
        return data;
    } catch (error) {
        console.error("Custom stitching failed:", error);
        throw error;
    }
}
```

### Progressive Loading

```javascript
// Load and stitch progressively
async function progressiveStitch(parts, contentType) {
    const results = [];
    
    for (const part of parts) {
        try {
            const partData = await loadPart(part);
            results.push(partData);
        } catch (error) {
            console.error(`Failed to load part ${part}:`, error);
        }
    }
    
    return await ooST.stitchAsDataUrl({
        parts: results,
        contentType: contentType
    });
}
```
