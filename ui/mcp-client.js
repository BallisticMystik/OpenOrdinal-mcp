/**
 * Open Ordinal MCP Server - MCP Client Integration
 * Handles communication with the MCP server
 */

class MCPClient {
    constructor() {
        this.serverUrl = 'ws://localhost:3000/mcp';
        this.connection = null;
        this.isConnected = false;
        this.reconnectAttempts = 0;
        this.maxReconnectAttempts = 5;
        this.reconnectDelay = 1000;
        this.messageQueue = [];
        this.pendingRequests = new Map();
        this.requestId = 0;
        
        this.init();
    }
    
    init() {
        this.connect();
        this.setupEventListeners();
    }
    
    connect() {
        try {
            this.connection = new WebSocket(this.serverUrl);
            this.setupConnectionHandlers();
        } catch (error) {
            console.error('Failed to create WebSocket connection:', error);
            this.handleConnectionError();
        }
    }
    
    setupConnectionHandlers() {
        this.connection.onopen = () => {
            console.log('MCP Server connected');
            this.isConnected = true;
            this.reconnectAttempts = 0;
            this.processMessageQueue();
            this.updateConnectionStatus(true);
        };
        
        this.connection.onmessage = (event) => {
            this.handleMessage(event.data);
        };
        
        this.connection.onclose = () => {
            console.log('MCP Server disconnected');
            this.isConnected = false;
            this.updateConnectionStatus(false);
            this.attemptReconnect();
        };
        
        this.connection.onerror = (error) => {
            console.error('MCP Server connection error:', error);
            this.handleConnectionError();
        };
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
    
    handleMessage(data) {
        try {
            const message = JSON.parse(data);
            
            if (message.type === 'response') {
                this.handleResponse(message);
            } else if (message.type === 'notification') {
                this.handleNotification(message);
            } else if (message.type === 'error') {
                this.handleError(message);
            }
        } catch (error) {
            console.error('Failed to parse MCP message:', error);
        }
    }
    
    handleResponse(message) {
        const requestId = message.requestId;
        const pendingRequest = this.pendingRequests.get(requestId);
        
        if (pendingRequest) {
            this.pendingRequests.delete(requestId);
            
            if (message.success) {
                pendingRequest.resolve(message.result);
            } else {
                pendingRequest.reject(new Error(message.error));
            }
        }
    }
    
    handleNotification(message) {
        console.log('MCP Notification:', message);
        // Handle server notifications
        if (message.notification === 'tool_executed') {
            this.showToolExecutionNotification(message.data);
        } else if (message.notification === 'server_status') {
            this.updateServerStatus(message.data);
        }
    }
    
    handleError(message) {
        console.error('MCP Error:', message);
        this.showErrorNotification(message.error);
    }
    
    async executeTool(toolName, parameters = {}) {
        if (!this.isConnected) {
            throw new Error('MCP Server not connected');
        }
        
        const requestId = ++this.requestId;
        const request = {
            type: 'request',
            requestId: requestId,
            tool: toolName,
            parameters: parameters,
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
    
    async listTools() {
        if (!this.isConnected) {
            throw new Error('MCP Server not connected');
        }
        
        const requestId = ++this.requestId;
        const request = {
            type: 'list_tools',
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
    
    processMessageQueue() {
        while (this.messageQueue.length > 0 && this.isConnected) {
            const message = this.messageQueue.shift();
            try {
                this.connection.send(JSON.stringify(message));
            } catch (error) {
                console.error('Failed to send queued message:', error);
                this.messageQueue.unshift(message);
                break;
            }
        }
    }
    
    queueMessage(message) {
        this.messageQueue.push(message);
        if (this.isConnected) {
            this.processMessageQueue();
        }
    }
    
    attemptReconnect() {
        if (this.reconnectAttempts < this.maxReconnectAttempts) {
            this.reconnectAttempts++;
            const delay = this.reconnectDelay * Math.pow(2, this.reconnectAttempts - 1);
            
            console.log(`Attempting to reconnect in ${delay}ms (attempt ${this.reconnectAttempts}/${this.maxReconnectAttempts})`);
            
            setTimeout(() => {
                this.connect();
            }, delay);
        } else {
            console.error('Max reconnection attempts reached');
            this.showConnectionError();
        }
    }
    
    handleConnectionError() {
        this.isConnected = false;
        this.updateConnectionStatus(false);
        this.showConnectionError();
    }
    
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
            window.mcpApp.addOutputLine('Please check if the server is running on localhost:3000');
        }
    }
    
    disconnect() {
        if (this.connection) {
            this.connection.close();
            this.connection = null;
        }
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
            reconnectAttempts: this.reconnectAttempts,
            pendingRequests: this.pendingRequests.size,
            queuedMessages: this.messageQueue.length
        };
    }
}

// Export for use in other modules
window.MCPClient = MCPClient;
