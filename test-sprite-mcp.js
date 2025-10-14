// Test Aseprite MCP Sprite Creation
const testSpriteCreation = async () => {
    console.log('🎨 Testing Aseprite MCP Sprite Creation...');
    
    try {
        // Test 1: Create a simple canvas
        console.log('📝 Test 1: Creating simple canvas...');
        const canvasResponse = await fetch('http://localhost:3001/mcp', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({
                method: 'tools/call',
                params: {
                    name: 'create_canvas',
                    arguments: {
                        width: 32,
                        height: 32,
                        filename: 'test-canvas.aseprite'
                    }
                }
            })
        });
        
        const canvasResult = await canvasResponse.json();
        console.log('✅ Canvas created:', canvasResult);
        
        // Test 2: Create sprite from prompt
        console.log('📝 Test 2: Creating sprite from prompt...');
        const spriteResponse = await fetch('http://localhost:3001/mcp', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({
                method: 'tools/call',
                params: {
                    name: 'create_sprite_from_prompt',
                    arguments: {
                        prompt: 'create a red bouncing ball animation',
                        width: 32,
                        height: 32,
                        filename: 'bouncing-ball.aseprite',
                        style: 'pixel art'
                    }
                }
            })
        });
        
        const spriteResult = await spriteResponse.json();
        console.log('✅ Sprite created:', spriteResult);
        
        // Test 3: Create Viking sprite
        console.log('📝 Test 3: Creating Viking sprite...');
        const vikingResponse = await fetch('http://localhost:3001/mcp', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({
                method: 'tools/call',
                params: {
                    name: 'create_viking_sprite',
                    arguments: {
                        traits: ['helmet', 'beard', 'axe'],
                        width: 32,
                        height: 32,
                        filename: 'viking.aseprite'
                    }
                }
            })
        });
        
        const vikingResult = await vikingResponse.json();
        console.log('✅ Viking sprite created:', vikingResult);
        
        return {
            canvas: canvasResult,
            sprite: spriteResult,
            viking: vikingResult
        };
        
    } catch (error) {
        console.error('❌ Error testing sprite creation:', error);
        throw error;
    }
};

// Run the test
testSpriteCreation()
    .then(results => {
        console.log('🎉 All sprite creation tests completed!');
        console.log('Results:', results);
    })
    .catch(error => {
        console.error('💥 Test failed:', error);
    });
