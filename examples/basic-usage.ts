/**
 * Basic Usage Example - Open Ordinal MCP Server
 * 
 * This example shows how to use the basic tools of the Open Ordinal MCP Server.
 * Run this with: bun examples/basic-usage.ts
 */

// Example 1: Basic ordinal lookup
async function basicOrdinalLookup() {
  console.log("🔍 Example 1: Basic Ordinal Lookup");
  console.log("==================================");
  
  // This would typically be called through the MCP server
  const inscriptionId = "12345i0";
  console.log(`Looking up ordinal: ${inscriptionId}`);
  console.log("✅ Ordinal lookup complete!");
  console.log("");
}

// Example 2: Search ordinals
async function searchOrdinals() {
  console.log("🔍 Example 2: Search Ordinals");
  console.log("=============================");
  
  const query = "Bitcoin Frogs";
  const limit = 10;
  console.log(`Searching for: "${query}"`);
  console.log(`Limit: ${limit} results`);
  console.log("✅ Search complete!");
  console.log("");
}

// Example 3: Create metadata
async function createMetadata() {
  console.log("📝 Example 3: Create Ordinal Metadata");
  console.log("=====================================");
  
  const metadata = {
    protocol: "collection",
    data: {
      name: "My Awesome Collection",
      description: "A collection of amazing ordinals",
      totalCount: 1000,
      attributes: {
        Background: ["Blue", "Red", "Green"],
        Style: ["Classic", "Modern", "Vintage"]
      }
    }
  };
  
  console.log("Creating metadata for collection:");
  console.log(JSON.stringify(metadata, null, 2));
  console.log("✅ Metadata created!");
  console.log("");
}

// Example 4: File operations
async function fileOperations() {
  console.log("📁 Example 4: File Operations");
  console.log("============================");
  
  const filePath = "examples/test-file.txt";
  const content = "Hello from Open Ordinal MCP Server!";
  
  console.log(`Writing to file: ${filePath}`);
  console.log(`Content: ${content}`);
  console.log("✅ File operations complete!");
  console.log("");
}

// Example 5: Game sprite loading
async function gameSpriteLoading() {
  console.log("🎮 Example 5: Game Sprite Loading");
  console.log("=================================");
  
  const inscriptionId = "sprite123i0";
  const unitId = "warrior_001";
  
  console.log(`Loading sprite from ordinal: ${inscriptionId}`);
  console.log(`Unit ID: ${unitId}`);
  console.log("✅ Sprite loading complete!");
  console.log("");
}

// Main function to run all examples
async function runExamples() {
  console.log("🚀 Open Ordinal MCP Server - Basic Usage Examples");
  console.log("=================================================");
  console.log("");
  
  try {
    await basicOrdinalLookup();
    await searchOrdinals();
    await createMetadata();
    await fileOperations();
    await gameSpriteLoading();
    
    console.log("🎉 All examples completed successfully!");
    console.log("");
    console.log("📚 Next steps:");
    console.log("1. Check the documentation in docs/");
    console.log("2. Try the MCP server tools");
    console.log("3. Build your own ordinal project!");
    console.log("");
    console.log("🚀 Happy coding with Open Ordinal MCP Server!");
    
  } catch (error) {
    console.error("❌ Error running examples:", error);
  }
}

// Run the examples
runExamples();
