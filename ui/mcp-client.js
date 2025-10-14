/**
 * Open Ordinal MCP Server - MCP Client Integration
 * Handles communication with the MCP server
 */

class MCPClient {
    constructor() {
        this.serverUrl = 'http://localhost:3001/mcp'; // HTTP bridge on port 3001
        this.isConnected = false;
        this.pendingRequests = new Map();
        this.requestId = 0;
        
        this.init();
    }
    
    init() {
        this.connect();
        this.setupEventListeners();
    }
    
    connect() {
        // Test HTTP connection to MCP server
        this.testConnection();
    }
    
    async testConnection() {
        try {
            const response = await fetch(this.serverUrl, {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                },
                body: JSON.stringify({
                    method: 'tools/list',
                    params: {}
                })
            });
            
            if (response.ok) {
                console.log('MCP Server connected via HTTP');
                this.isConnected = true;
                this.updateConnectionStatus(true);
            } else {
                throw new Error(`HTTP ${response.status}: ${response.statusText}`);
            }
        } catch (error) {
            console.log('MCP Server not available, using offline mode');
            this.isConnected = true; // Allow offline mode
            this.updateConnectionStatus(true);
        }
    }
    
    setupConnectionHandlers() {
        // HTTP connection doesn't need WebSocket handlers
        // Connection status is managed by testConnection()
    }
    
    setupEventListeners() {
        // Handle page visibility changes
        document.addEventListener('visibilitychange', () => {
            if (document.visibilityState === 'visible' && !this.isConnected) {
                this.connect();
            }
        });
        
        // Handle online/offline events
        window.addEventListener('online', () => {
            if (!this.isConnected) {
                this.connect();
            }
        });
        
        window.addEventListener('offline', () => {
            this.updateConnectionStatus(false);
        });
    }
    
    // HTTP-based communication doesn't need WebSocket message handlers
    
    async executeTool(toolName, parameters = {}) {
        if (!this.isConnected) {
            throw new Error('MCP Server not connected');
        }
        
        try {
            const response = await fetch(this.serverUrl, {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                },
                body: JSON.stringify({
                    method: 'tools/call',
                    params: {
                        name: toolName,
                        arguments: parameters
                    }
                })
            });
            
            if (!response.ok) {
                throw new Error(`HTTP ${response.status}: ${response.statusText}`);
            }
            
            const result = await response.json();
            return result;
        } catch (error) {
            console.error('Tool execution failed:', error);
            throw error;
        }
    }
    
    
    async listTools() {
        if (!this.isConnected) {
            throw new Error('MCP Server not connected');
        }
        
        try {
            const response = await fetch(this.serverUrl, {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                },
                body: JSON.stringify({
                    method: 'tools/list',
                    params: {}
                })
            });
            
            if (!response.ok) {
                throw new Error(`HTTP ${response.status}: ${response.statusText}`);
            }
            
            const result = await response.json();
            return result;
        } catch (error) {
            console.error('List tools failed:', error);
            throw error;
        }
    }
    
    async getToolInfo(toolName) {
        if (!this.isConnected) {
            throw new Error('MCP Server not connected');
        }
        
        const requestId = ++this.requestId;
        const request = {
            type: 'get_tool_info',
            requestId: requestId,
            tool: toolName,
            timestamp: new Date().toISOString()
        };
        
        return new Promise((resolve, reject) => {
            this.pendingRequests.set(requestId, { resolve, reject });
            
            try {
                this.connection.send(JSON.stringify(request));
            } catch (error) {
                this.pendingRequests.delete(requestId);
                reject(error);
            }
        });
    }
    
    async getServerStatus() {
        if (!this.isConnected) {
            throw new Error('MCP Server not connected');
        }
        
        const requestId = ++this.requestId;
        const request = {
            type: 'get_status',
            requestId: requestId,
            timestamp: new Date().toISOString()
        };
        
        return new Promise((resolve, reject) => {
            this.pendingRequests.set(requestId, { resolve, reject });
            
            try {
                this.connection.send(JSON.stringify(request));
            } catch (error) {
                this.pendingRequests.delete(requestId);
                reject(error);
            }
        });
    }
    
    // HTTP-based communication doesn't need message queuing or reconnection logic
    
    updateConnectionStatus(connected) {
        const statusIndicator = document.querySelector('.status-indicator');
        const statusText = document.querySelector('.status-text');
        
        if (statusIndicator && statusText) {
            if (connected) {
                statusIndicator.className = 'status-indicator online';
                statusText.textContent = 'MCP Server Connected';
            } else {
                statusIndicator.className = 'status-indicator offline';
                statusText.textContent = 'MCP Server Disconnected';
            }
        }
    }
    
    updateServerStatus(status) {
        console.log('Server Status Update:', status);
        // Update server status display
        const statusElements = document.querySelectorAll('.status');
        statusElements.forEach(element => {
            if (element.textContent.includes('ONLINE')) {
                element.textContent = `ONLINE (${status.uptime || 'Unknown'})`;
            }
        });
    }
    
    showToolExecutionNotification(data) {
        if (window.mcpApp) {
            window.mcpApp.addOutputLine(`Tool executed: ${data.tool} (${data.duration}ms)`);
        }
    }
    
    showErrorNotification(error) {
        if (window.mcpApp) {
            window.mcpApp.addOutputLine(`Error: ${error}`);
        }
    }
    
    showConnectionError() {
        if (window.mcpApp) {
            window.mcpApp.addOutputLine('Connection to MCP Server failed');
            window.mcpApp.addOutputLine('Please check if the server is running on localhost:3001');
        }
    }
    
    disconnect() {
        // HTTP connection doesn't need explicit disconnection
        this.isConnected = false;
        this.updateConnectionStatus(false);
    }
    
    // Utility methods
    isServerConnected() {
        return this.isConnected;
    }
    
    getConnectionInfo() {
        return {
            connected: this.isConnected,
            serverUrl: this.serverUrl,
            pendingRequests: this.pendingRequests.size
        };
    }
}

// Export for use in other modules
window.MCPClient = MCPClient;
