# Open Ordinal Bootstrap Documentation

The Open Ordinal Bootstrap library provides application initialization and bootstrapping for Bitcoin Ordinals.

## Core Concepts

### Bootstrap Modes

The bootstrap system supports multiple modes for different initialization scenarios:

- **Mode 0**: Load by metadata options and boot
- **Mode 4**: Load by SAT and boot

### Bootstrap Options

```typescript
interface IBootstrapOptions {
    mode: BootstrapMode;
    id?: number;
    sat?: number;
    index?: number;
    data?: any;
    res?: { [_: string]: IBootstrapResource };
    oo?: IBootstrapOpenOrdinalModules;
    dev?: string;
}
```

## Basic Usage

### HTML Bootstrap Example

```html
<!DOCTYPE html>
<html>
<head><title>Ordinal</title></head>
<body>
    <div id="message"></div>
    <script type="module">
        import * as ooBS from '/content/<BootstrapInscriptionId>';
        await ooBS.bootstrap({
            mode: 4,
            sat: "<SatWhereYourModuleIs>",
            data: { text: "Hello world!" }
        });
    </script>
</body>
</html>
```

### JavaScript Module Example

```javascript
module.exports = {
    bootstrap: (options, data, resources, ooModules) => {
        // `options` contain the `options` used when bootstraping
        // `data` contain the `data` for bootstrapping
        // `resources` contain an array of resources that was loaded by the bootstrapper
        // `ooModules` contain an object with Open Ordinal Modules if they are set in the options

        // Do the init and setup of the dynamic ordinal here.
        let message = data.text; // message now contains "Hello world!"
        document.getElementById("message").innerHTML = message;
    }
};
```

## Configuration

### Bootstrap Options

```typescript
const options = new BootstrapOptions({
    mode: BootstrapMode.LoadByMetadataOptionsAndBoot,
    id: 12345,
    sat: 67890,
    index: 1,
    data: { key: "value" },
    res: { 
        "resourceName": { 
            inscriptionId: 54321 
        } 
    },
    oo: { modules: [] },
    dev: "./dev-module.js"
});
```

### Metadata Configuration

```json
{
    "bootstrap": {
        "mode": 4,
        "sat": 156280470238361,
        "data": {}
    }
}
```

## Bootstrap Modes

### Mode 0: Load by Metadata Options and Boot

```html
<script type="module">
    import * as ooBS from '/content/<BootstrapInscriptionId>';
    await ooBS.bootstrap();
</script>
```

### Mode 4: Load by SAT and Boot

```html
<script type="module">
    import * as ooBS from '/content/<BootstrapInscriptionId>';
    await ooBS.bootstrap({
        mode: 4,
        sat: "<SatWhereYourModuleIs>",
        data: { text: "Hello world!" }
    });
</script>
```

## Resource Management

### Bootstrap Resources

```typescript
interface IBootstrapResource {
    id?: string;
    sat?: number;
    index?: number;
}
```

### Adding Resources

```typescript
const options = new BootstrapOptions({
    res: {
        "myResource": {
            inscriptionId: "12345",
            sat: 67890,
            index: 1
        }
    }
});
```

## Open Ordinal Modules

### Bootstrap Open Ordinal Modules

```typescript
interface IBootstrapOpenOrdinalModules {
    modules: any[];
}
```

### Configuration

```typescript
const ooModules = new BootstrapOpenOrdinalModules({
    modules: [
        // Module configurations
    ]
});
```

## Development Mode

### Development Path

```typescript
const options = new BootstrapOptions({
    dev: "./dev-module.js" // Relative path to module to boot
});
```

**Note**: The `dev` property should never be present in actual inscribed ordinals - it's only for development.

## Theme Management

### Theme Initialization

```javascript
document.documentElement.dataset.theme = localStorage.getItem("tsd-theme") || "os";
document.body.style.display = "none";
setTimeout(() => 
    app ? app.showPage() : document.body.style.removeProperty("display"), 
    500
);
```

## Google Analytics Integration

### Analytics Setup

```javascript
window.dataLayer = window.dataLayer || [];
function gtag(){dataLayer.push(arguments);}
gtag('js', new Date());
gtag('config', 'G-XHBQC2GFXJ');
```

## Bootstrap Function

### Async Bootstrap

```typescript
bootstrap(options: IBootstrapOptions): Promise<void>
```

### Example Usage

```typescript
import { bootstrap } from 'open-ordinal-bootstrap';

const options = {
    mode: BootstrapMode.LoadByMetadataOptionsAndBoot,
    data: { message: "Hello World" }
};

await bootstrap(options);
```

## Error Handling

```javascript
try {
    await ooBS.bootstrap(options);
    console.log("Bootstrap successful");
} catch (error) {
    console.error("Bootstrap failed:", error);
}
```

## Integration Examples

### With Metadata

```json
{
    "bootstrap": {
        "mode": 4,
        "sat": 156280470238361,
        "data": {
            "title": "My Ordinal App",
            "version": "1.0.0"
        }
    }
}
```

### With Resources

```typescript
const options = new BootstrapOptions({
    mode: BootstrapMode.LoadByMetadataOptionsAndBoot,
    res: {
        "config": { inscriptionId: "config123" },
        "assets": { inscriptionId: "assets456" }
    }
});
```

## Best Practices

1. **Use appropriate bootstrap modes** for your use case
2. **Handle errors gracefully** in your bootstrap functions
3. **Use development mode** only during development
4. **Leverage metadata** for configuration when possible
5. **Test thoroughly** before inscribing to mainnet
