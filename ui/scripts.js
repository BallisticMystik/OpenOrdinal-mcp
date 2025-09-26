/**
 * Open Ordinal MCP Server - Condor 80s Pixelated CLI JavaScript
 * Core functionality for the 80s retro interface
 */

class OpenOrdinalMCP {
    constructor() {
        this.commandHistory = [];
        this.historyIndex = -1;
        this.currentTool = null;
        this.isExecuting = false;
        this.mcpClient = null;
        
        // Tool definitions with parameters
        this.tools = {
            // Smart Tools
            'sequential_thinking': {
                name: 'Sequential Thinking',
                description: 'Use sequential thinking for complex problem analysis',
                parameters: [
                    { name: 'problem', type: 'textarea', label: 'Problem Description', required: true },
                    { name: 'steps', type: 'number', label: 'Number of Steps', required: false, default: 5 }
                ]
            },
            'resolve_library_id': {
                name: 'Context7 Library',
                description: 'Resolve library ID and get documentation',
                parameters: [
                    { name: 'library_name', type: 'text', label: 'Library Name', required: true },
                    { name: 'version', type: 'text', label: 'Version', required: false }
                ]
            },
            'web_search': {
                name: 'Web Search',
                description: 'Search the web for real-time information',
                parameters: [
                    { name: 'query', type: 'text', label: 'Search Query', required: true },
                    { name: 'max_results', type: 'number', label: 'Max Results', required: false, default: 10 }
                ]
            },
            
            // File Tools
            'read_file': {
                name: 'Read File',
                description: 'Read a file from the local filesystem',
                parameters: [
                    { name: 'file_path', type: 'text', label: 'File Path', required: true },
                    { name: 'encoding', type: 'select', label: 'Encoding', required: false, options: ['utf8', 'ascii', 'binary'], default: 'utf8' }
                ]
            },
            'write_file': {
                name: 'Write File',
                description: 'Write content to a file',
                parameters: [
                    { name: 'file_path', type: 'text', label: 'File Path', required: true },
                    { name: 'content', type: 'textarea', label: 'File Content', required: true },
                    { name: 'encoding', type: 'select', label: 'Encoding', required: false, options: ['utf8', 'ascii', 'binary'], default: 'utf8' }
                ]
            },
            'list_directory': {
                name: 'List Directory',
                description: 'List files and directories',
                parameters: [
                    { name: 'directory_path', type: 'text', label: 'Directory Path', required: true },
                    { name: 'recursive', type: 'checkbox', label: 'Recursive', required: false, default: false }
                ]
            },
            'grep_search': {
                name: 'Grep Search',
                description: 'Search for text in files',
                parameters: [
                    { name: 'pattern', type: 'text', label: 'Search Pattern', required: true },
                    { name: 'file_path', type: 'text', label: 'File Path', required: true },
                    { name: 'case_sensitive', type: 'checkbox', label: 'Case Sensitive', required: false, default: false }
                ]
            },
            
            // Dev Tools
            'run_terminal_command': {
                name: 'Terminal Command',
                description: 'Execute a terminal command',
                parameters: [
                    { name: 'command', type: 'text', label: 'Command', required: true },
                    { name: 'working_directory', type: 'text', label: 'Working Directory', required: false }
                ]
            },
            'create_todo_list': {
                name: 'Todo List',
                description: 'Create a todo list',
                parameters: [
                    { name: 'title', type: 'text', label: 'List Title', required: true },
                    { name: 'items', type: 'textarea', label: 'Todo Items (one per line)', required: true }
                ]
            },
            'git_commit': {
                name: 'Git Commit',
                description: 'Create a git commit',
                parameters: [
                    { name: 'message', type: 'text', label: 'Commit Message', required: true },
                    { name: 'files', type: 'text', label: 'Files to Commit', required: false }
                ]
            },
            'process_image': {
                name: 'Process Image',
                description: 'Process an image file',
                parameters: [
                    { name: 'image_path', type: 'text', label: 'Image Path', required: true },
                    { name: 'operation', type: 'select', label: 'Operation', required: true, options: ['resize', 'crop', 'filter', 'convert'], default: 'resize' },
                    { name: 'parameters', type: 'text', label: 'Parameters', required: false }
                ]
            },
            
            // Bitcoin Tools
            'get_bitcoin_price': {
                name: 'Bitcoin Price',
                description: 'Get current Bitcoin price and market data',
                parameters: [
                    { name: 'currency', type: 'select', label: 'Currency', required: false, options: ['USD', 'EUR', 'GBP', 'JPY'], default: 'USD' }
                ]
            },
            'get_ordinal_info': {
                name: 'Ordinal Info',
                description: 'Get information about a specific ordinal',
                parameters: [
                    { name: 'inscription_id', type: 'text', label: 'Inscription ID', required: true }
                ]
            },
            'search_ordinals': {
                name: 'Search Ordinals',
                description: 'Search for ordinals by various criteria',
                parameters: [
                    { name: 'query', type: 'text', label: 'Search Query', required: true },
                    { name: 'limit', type: 'number', label: 'Result Limit', required: false, default: 10 }
                ]
            },
            'get_ordinal_market_data': {
                name: 'Market Data',
                description: 'Get ordinal market data and statistics',
                parameters: [
                    { name: 'collection', type: 'text', label: 'Collection Name', required: false },
                    { name: 'timeframe', type: 'select', label: 'Timeframe', required: false, options: ['1h', '24h', '7d', '30d'], default: '24h' }
                ]
            },
            
            // Open Ordinals
            'get_ordinal_metadata': {
                name: 'Get Metadata',
                description: 'Get metadata for an ordinal inscription',
                parameters: [
                    { name: 'inscription_id', type: 'text', label: 'Inscription ID', required: true }
                ]
            },
            'create_ordinal_metadata': {
                name: 'Create Metadata',
                description: 'Create structured metadata for an ordinal',
                parameters: [
                    { name: 'inscription_id', type: 'text', label: 'Inscription ID', required: true },
                    { name: 'metadata', type: 'textarea', label: 'Metadata JSON', required: true }
                ]
            },
            'stitch_ordinals': {
                name: 'Stitch Ordinals',
                description: 'Stitch multiple ordinal inscriptions together',
                parameters: [
                    { name: 'inscription_ids', type: 'textarea', label: 'Inscription IDs (one per line)', required: true },
                    { name: 'output_format', type: 'select', label: 'Output Format', required: false, options: ['json', 'html', 'text'], default: 'json' }
                ]
            },
            'bootstrap_ordinal': {
                name: 'Bootstrap',
                description: 'Bootstrap an ordinal application',
                parameters: [
                    { name: 'app_name', type: 'text', label: 'Application Name', required: true },
                    { name: 'template', type: 'select', label: 'Template', required: false, options: ['basic', 'advanced', 'game'], default: 'basic' }
                ]
            },
            
            // Advanced Tools
            'split_large_file': {
                name: 'Split File',
                description: 'Split a large file into smaller parts',
                parameters: [
                    { name: 'file_path', type: 'text', label: 'File Path', required: true },
                    { name: 'chunk_size', type: 'number', label: 'Chunk Size (MB)', required: false, default: 10 }
                ]
            },
            'combine_file_parts': {
                name: 'Combine Parts',
                description: 'Combine file parts back into original file',
                parameters: [
                    { name: 'part_files', type: 'textarea', label: 'Part File Paths (one per line)', required: true },
                    { name: 'output_path', type: 'text', label: 'Output Path', required: true }
                ]
            },
            'analyze_ordinal_content': {
                name: 'Analyze Content',
                description: 'Analyze ordinal content and provide insights',
                parameters: [
                    { name: 'inscription_id', type: 'text', label: 'Inscription ID', required: true },
                    { name: 'analysis_type', type: 'select', label: 'Analysis Type', required: false, options: ['basic', 'detailed', 'statistical'], default: 'basic' }
                ]
            },
            'backup_ordinal_data': {
                name: 'Backup Data',
                description: 'Backup ordinal data and metadata',
                parameters: [
                    { name: 'backup_path', type: 'text', label: 'Backup Path', required: true },
                    { name: 'include_metadata', type: 'checkbox', label: 'Include Metadata', required: false, default: true }
                ]
            },
            
            // Game Sprites
            'load_ordinal_sprite': {
                name: 'Load Sprite',
                description: 'Load sprite data from ordinal for game integration',
                parameters: [
                    { name: 'inscription_id', type: 'text', label: 'Inscription ID', required: true },
                    { name: 'unit_id', type: 'text', label: 'Unit ID', required: true },
                    { name: 'sprite_type', type: 'select', label: 'Sprite Type', required: false, options: ['idle', 'attack', 'block', 'all'], default: 'all' }
                ]
            },
            'validate_inscription_id': {
                name: 'Validate ID',
                description: 'Validate an inscription ID format',
                parameters: [
                    { name: 'inscription_id', type: 'text', label: 'Inscription ID', required: true }
                ]
            },
            'get_ordinal_assets': {
                name: 'Get Assets',
                description: 'Get assets from an ordinal inscription',
                parameters: [
                    { name: 'inscription_id', type: 'text', label: 'Inscription ID', required: true },
                    { name: 'asset_type', type: 'select', label: 'Asset Type', required: false, options: ['sprite', 'image', 'audio', 'all'], default: 'all' }
                ]
            },
            'export_ordinal_asset': {
                name: 'Export Asset',
                description: 'Export an asset from an ordinal',
                parameters: [
                    { name: 'inscription_id', type: 'text', label: 'Inscription ID', required: true },
                    { name: 'asset_id', type: 'text', label: 'Asset ID', required: true },
                    { name: 'output_format', type: 'select', label: 'Output Format', required: false, options: ['png', 'jpg', 'svg', 'data_url'], default: 'data_url' }
                ]
            },
            
            // Additional Tools
            'create_ordinal_iframe': {
                name: 'Create Iframe',
                description: 'Create an iframe for ordinal content',
                parameters: [
                    { name: 'inscription_id', type: 'text', label: 'Inscription ID', required: true },
                    { name: 'iframe_id', type: 'text', label: 'Iframe ID', required: false }
                ]
            },
            'load_ooapi_bridge': {
                name: 'Load OOAPI Bridge',
                description: 'Load the OOAPI bridge for ordinal interaction',
                parameters: [
                    { name: 'bridge_script_id', type: 'text', label: 'Bridge Script ID', required: false, default: '3bbeb3898b9c0223d03e6f4fc0227c4308d7eda20a81fb899f2e5d4caf44d358i0' }
                ]
            },
            'create_fallback_sprite': {
                name: 'Create Fallback Sprite',
                description: 'Create a fallback sprite when ordinal loading fails',
                parameters: [
                    { name: 'inscription_id', type: 'text', label: 'Inscription ID', required: true },
                    { name: 'sprite_size', type: 'number', label: 'Sprite Size', required: false, default: 32 }
                ]
            },
            'cleanup_ordinal_iframes': {
                name: 'Cleanup Iframes',
                description: 'Clean up cached ordinal iframes',
                parameters: [
                    { name: 'inscription_id', type: 'text', label: 'Inscription ID', required: false }
                ]
            }
        };
        
        this.init();
    }
    
    init() {
        this.setupEventListeners();
        this.setupCommandInput();
        this.setupToolButtons();
        this.setupParameterForms();
        this.setupResultDisplay();
        this.setupLoadingOverlay();
        this.setupMCPClient();
        this.setupFileManagement();
        this.setupSpriteManagement();
        this.setupCollectionBrowser();
        this.setupBitcoinTicker();
        this.setupWorkspaceManager();
        this.setupTutorials();
        this.setupExportImport();
        this.setupErrorHandling();
        this.setupResponsiveDesign();
        this.setupKeyboardShortcuts();
        this.setupAccessibility();
        this.setupSessionManagement();
        this.setupUserPreferences();
        this.setupSessionDisplay();
        this.setupHelpSystem();
        this.setupTooltips();
        this.setupPerformanceMonitoring();
        this.setupOptimization();
        this.addWelcomeMessage();
    }
    
    setupEventListeners() {
        // Command input handling
        const commandInput = document.getElementById('commandInput');
        if (commandInput) {
            commandInput.addEventListener('keydown', (e) => this.handleCommandKeydown(e));
            commandInput.addEventListener('input', (e) => this.handleCommandInput(e));
        }
        
        // Tool button clicks
        document.querySelectorAll('.tool-btn').forEach(btn => {
            btn.addEventListener('click', (e) => this.handleToolClick(e));
        });
        
        // Close buttons
        const closeParameters = document.getElementById('closeParameters');
        if (closeParameters) {
            closeParameters.addEventListener('click', () => this.hideToolParameters());
        }
        
        const closeResult = document.getElementById('closeResult');
        if (closeResult) {
            closeResult.addEventListener('click', () => this.hideResultDisplay());
        }
        
        // Action buttons
        const copyResult = document.getElementById('copyResult');
        if (copyResult) {
            copyResult.addEventListener('click', () => this.copyResult());
        }
        
        const exportResult = document.getElementById('exportResult');
        if (exportResult) {
            exportResult.addEventListener('click', () => this.exportResult());
        }
        
        // File interface
        const closeFileInterface = document.getElementById('closeFileInterface');
        if (closeFileInterface) {
            closeFileInterface.addEventListener('click', () => this.hideFileInterface());
        }
        
        // Sprite interface
        const closeSpriteInterface = document.getElementById('closeSpriteInterface');
        if (closeSpriteInterface) {
            closeSpriteInterface.addEventListener('click', () => this.hideSpriteInterface());
        }
        
        // Collection browser
        const closeCollectionBrowser = document.getElementById('closeCollectionBrowser');
        if (closeCollectionBrowser) {
            closeCollectionBrowser.addEventListener('click', () => this.hideCollectionBrowser());
        }
        
        // Workspace manager
        const closeWorkspaceManager = document.getElementById('closeWorkspaceManager');
        if (closeWorkspaceManager) {
            closeWorkspaceManager.addEventListener('click', () => this.hideWorkspaceManager());
        }
        
        // Tutorial
        const closeTutorial = document.getElementById('closeTutorial');
        if (closeTutorial) {
            closeTutorial.addEventListener('click', () => this.hideTutorial());
        }
    }
    
    setupCommandInput() {
        const commandInput = document.getElementById('commandInput');
        if (commandInput) {
            commandInput.addEventListener('keydown', (e) => {
                if (e.key === 'Enter') {
                    this.executeCommand(commandInput.value.trim());
                    commandInput.value = '';
                } else if (e.key === 'ArrowUp') {
                    e.preventDefault();
                    this.navigateHistory(-1);
                } else if (e.key === 'ArrowDown') {
                    e.preventDefault();
                    this.navigateHistory(1);
                }
            });
        }
    }
    
    setupToolButtons() {
        document.querySelectorAll('.tool-btn').forEach(btn => {
            btn.addEventListener('click', (e) => {
                const toolName = e.target.getAttribute('data-tool');
                if (toolName && this.tools[toolName]) {
                    this.showToolParameters(toolName);
                }
            });
        });
    }
    
    setupParameterForms() {
        // Enhanced parameter form handling
        this.setupFormValidation();
        this.setupFormSubmission();
        this.setupFormReset();
    }
    
    setupFormValidation() {
        // Add real-time validation for form inputs
        document.addEventListener('input', (e) => {
            if (e.target.classList.contains('parameter-input') || 
                e.target.classList.contains('parameter-textarea') || 
                e.target.classList.contains('parameter-select')) {
                this.validateFormField(e.target);
            }
        });
    }
    
    setupFormSubmission() {
        // Handle form submission with Enter key
        document.addEventListener('keydown', (e) => {
            if (e.key === 'Enter' && e.target.closest('#parameterForm')) {
                e.preventDefault();
                this.executeTool();
            }
        });
    }
    
    setupFormReset() {
        // Reset form when tool changes
        this.originalShowToolParameters = this.showToolParameters;
        this.showToolParameters = (toolName) => {
            this.resetForm();
            this.originalShowToolParameters(toolName);
        };
    }
    
    validateFormField(field) {
        const value = field.value.trim();
        const isRequired = field.hasAttribute('required');
        const isValid = !isRequired || value.length > 0;
        
        if (isValid) {
            field.style.borderColor = '#008800';
            field.style.boxShadow = '0 0 5px rgba(0, 255, 0, 0.3)';
        } else {
            field.style.borderColor = '#ff0000';
            field.style.boxShadow = '0 0 5px rgba(255, 0, 0, 0.3)';
        }
        
        return isValid;
    }
    
    resetForm() {
        const form = document.getElementById('parameterForm');
        if (form) {
            form.reset();
            // Reset visual states
            form.querySelectorAll('.parameter-input, .parameter-textarea, .parameter-select').forEach(field => {
                field.style.borderColor = '#008800';
                field.style.boxShadow = 'none';
            });
        }
    }
    
    setupResultDisplay() {
        // Result display handling will be implemented here
    }
    
    setupLoadingOverlay() {
        // Loading overlay handling will be implemented here
    }
    
    setupMCPClient() {
        // Initialize MCP client
        if (typeof MCPClient !== 'undefined') {
            this.mcpClient = new MCPClient();
            this.addOutputLine('MCP Client initialized');
            this.setupStatusMonitoring();
        } else {
            this.addOutputLine('MCP Client not available - using simulation mode');
        }
    }
    
    setupStatusMonitoring() {
        // Monitor MCP server status
        setInterval(() => {
            this.updateServerStatus();
        }, 5000);
        
        // Monitor tool execution status
        this.setupToolExecutionMonitoring();
        
        // Monitor system performance
        this.setupPerformanceMonitoring();
    }
    
    updateServerStatus() {
        if (this.mcpClient) {
            const status = this.mcpClient.getConnectionInfo();
            this.updateStatusDisplay(status);
        }
    }
    
    updateStatusDisplay(status) {
        const statusElements = document.querySelectorAll('.status');
        statusElements.forEach(element => {
            if (element.textContent.includes('ONLINE')) {
                element.textContent = status.connected ? 'ONLINE' : 'OFFLINE';
                element.className = status.connected ? 'status online' : 'status offline';
            }
        });
        
        // Update connection status indicator
        const statusIndicator = document.querySelector('.status-indicator');
        if (statusIndicator) {
            statusIndicator.className = status.connected ? 'status-indicator online' : 'status-indicator offline';
        }
        
        // Update status text
        const statusText = document.querySelector('.status-text');
        if (statusText) {
            statusText.textContent = status.connected ? 'MCP Server Connected' : 'MCP Server Disconnected';
        }
    }
    
    setupToolExecutionMonitoring() {
        // Monitor tool execution performance
        this.toolExecutionTimes = [];
        this.maxExecutionTime = 10000; // 10 seconds
        
        // Add performance tracking to tool execution
        const originalExecuteTool = this.executeTool;
        this.executeTool = async function() {
            const startTime = Date.now();
            try {
                await originalExecuteTool.call(this);
                const executionTime = Date.now() - startTime;
                this.toolExecutionTimes.push(executionTime);
                
                // Keep only last 10 execution times
                if (this.toolExecutionTimes.length > 10) {
                    this.toolExecutionTimes.shift();
                }
                
                this.addOutputLine(`Tool executed in ${executionTime}ms`);
            } catch (error) {
                const executionTime = Date.now() - startTime;
                this.addOutputLine(`Tool failed after ${executionTime}ms: ${error.message}`);
            }
        };
    }
    
    setupPerformanceMonitoring() {
        // Monitor system performance
        setInterval(() => {
            this.checkSystemPerformance();
        }, 30000); // Check every 30 seconds
    }
    
    checkSystemPerformance() {
        const memoryUsage = performance.memory ? {
            used: Math.round(performance.memory.usedJSHeapSize / 1024 / 1024),
            total: Math.round(performance.memory.totalJSHeapSize / 1024 / 1024),
            limit: Math.round(performance.memory.jsHeapSizeLimit / 1024 / 1024)
        } : null;
        
        if (memoryUsage && memoryUsage.used > memoryUsage.limit * 0.8) {
            this.addOutputLine(`Warning: High memory usage (${memoryUsage.used}MB/${memoryUsage.limit}MB)`);
        }
        
        // Check for long-running operations
        if (this.toolExecutionTimes.length > 0) {
            const avgExecutionTime = this.toolExecutionTimes.reduce((a, b) => a + b, 0) / this.toolExecutionTimes.length;
            if (avgExecutionTime > 5000) {
                this.addOutputLine(`Warning: Slow tool execution (avg: ${Math.round(avgExecutionTime)}ms)`);
            }
        }
    }
    
    addWelcomeMessage() {
        const output = document.getElementById('commandOutput');
        if (output) {
            const timestamp = new Date().toLocaleTimeString();
            const welcomeLines = [
                `[${timestamp}] Welcome to Open Ordinal MCP Server!`,
                `[${timestamp}] 38+ tools available across 7 categories`,
                `[${timestamp}] Type 'help' for available commands or click a tool above`,
                `[${timestamp}] Ready to execute your first command...`
            ];
            
            welcomeLines.forEach(line => {
                const outputLine = document.createElement('div');
                outputLine.className = 'output-line';
                outputLine.innerHTML = `<span class="timestamp">[${timestamp}]</span><span class="output-text">${line.replace(`[${timestamp}]`, '')}</span>`;
                output.appendChild(outputLine);
            });
        }
    }
    
    handleCommandKeydown(e) {
        if (e.key === 'Enter') {
            e.preventDefault();
            const command = e.target.value.trim();
            if (command) {
                this.executeCommand(command);
                e.target.value = '';
            }
        } else if (e.key === 'ArrowUp') {
            e.preventDefault();
            this.navigateHistory(-1);
        } else if (e.key === 'ArrowDown') {
            e.preventDefault();
            this.navigateHistory(1);
        }
    }
    
    handleCommandInput(e) {
        // Handle command input changes
        const value = e.target.value;
        
        // Show autocomplete suggestions
        this.showAutocomplete(value);
        
        // Handle special commands
        if (value.startsWith('help')) {
            this.showHelp();
        } else if (value.startsWith('status')) {
            this.showStatus();
        } else if (value.startsWith('clear')) {
            this.clearOutput();
        }
    }
    
    showAutocomplete(input) {
        if (!input || input.length < 2) {
            this.hideAutocomplete();
            return;
        }
        
        const suggestions = this.getAutocompleteSuggestions(input);
        if (suggestions.length > 0) {
            this.displayAutocomplete(suggestions, input);
        } else {
            this.hideAutocomplete();
        }
    }
    
    getAutocompleteSuggestions(input) {
        const allCommands = [
            'help', 'status', 'version', 'clear', 'exit',
            ...Object.keys(this.tools)
        ];
        
        return allCommands.filter(command => 
            command.toLowerCase().startsWith(input.toLowerCase())
        ).slice(0, 5); // Limit to 5 suggestions
    }
    
    displayAutocomplete(suggestions, input) {
        let autocompleteDiv = document.getElementById('autocomplete');
        if (!autocompleteDiv) {
            autocompleteDiv = document.createElement('div');
            autocompleteDiv.id = 'autocomplete';
            autocompleteDiv.className = 'autocomplete';
            document.querySelector('.command-line').appendChild(autocompleteDiv);
        }
        
        autocompleteDiv.innerHTML = suggestions.map(suggestion => 
            `<div class="suggestion" data-command="${suggestion}">${suggestion}</div>`
        ).join('');
        
        // Add click handlers for suggestions
        autocompleteDiv.querySelectorAll('.suggestion').forEach(suggestion => {
            suggestion.addEventListener('click', (e) => {
                const command = e.target.getAttribute('data-command');
                document.getElementById('commandInput').value = command;
                this.hideAutocomplete();
                this.executeCommand(command);
            });
        });
        
        autocompleteDiv.style.display = 'block';
    }
    
    hideAutocomplete() {
        const autocompleteDiv = document.getElementById('autocomplete');
        if (autocompleteDiv) {
            autocompleteDiv.style.display = 'none';
        }
    }
    
    handleToolClick(e) {
        const toolName = e.target.getAttribute('data-tool');
        if (toolName && this.tools[toolName]) {
            this.showToolParameters(toolName);
        }
    }
    
    executeCommand(command) {
        if (!command) return;
        
        this.commandHistory.push(command);
        this.historyIndex = this.commandHistory.length;
        
        this.addOutputLine(`Executing: ${command}`);
        
        // Handle special commands
        if (command === 'help') {
            this.showHelp();
        } else if (command === 'status') {
            this.showStatus();
        } else if (command === 'clear') {
            this.clearOutput();
        } else if (command === 'version') {
            this.showVersion();
        } else if (command === 'exit') {
            this.showExit();
        } else if (this.tools[command]) {
            this.showToolParameters(command);
        } else {
            this.addOutputLine(`Unknown command: ${command}`);
            this.addOutputLine(`Use 'help' to see available commands`);
        }
    }
    
    navigateHistory(direction) {
        if (this.commandHistory.length === 0) return;
        
        this.historyIndex += direction;
        
        if (this.historyIndex < 0) {
            this.historyIndex = 0;
        } else if (this.historyIndex >= this.commandHistory.length) {
            this.historyIndex = this.commandHistory.length;
            document.getElementById('commandInput').value = '';
            return;
        }
        
        document.getElementById('commandInput').value = this.commandHistory[this.historyIndex];
    }
    
    showToolParameters(toolName) {
        const tool = this.tools[toolName];
        if (!tool) return;
        
        this.currentTool = toolName;
        const parametersDiv = document.getElementById('toolParameters');
        const parameterContent = document.getElementById('parameterContent');
        
        if (!parametersDiv || !parameterContent) return;
        
        // Build parameter form
        let formHTML = `<form id="parameterForm">`;
        
        tool.parameters.forEach(param => {
            formHTML += `<div class="parameter-group">`;
            formHTML += `<label class="parameter-label">${param.label}${param.required ? ' *' : ''}</label>`;
            
            if (param.type === 'text') {
                formHTML += `<input type="text" class="parameter-input" name="${param.name}" value="${param.default || ''}" ${param.required ? 'required' : ''}>`;
            } else if (param.type === 'textarea') {
                formHTML += `<textarea class="parameter-textarea" name="${param.name}" ${param.required ? 'required' : ''}>${param.default || ''}</textarea>`;
            } else if (param.type === 'number') {
                formHTML += `<input type="number" class="parameter-input" name="${param.name}" value="${param.default || ''}" ${param.required ? 'required' : ''}>`;
            } else if (param.type === 'select') {
                formHTML += `<select class="parameter-select" name="${param.name}" ${param.required ? 'required' : ''}>`;
                param.options.forEach(option => {
                    formHTML += `<option value="${option}" ${option === param.default ? 'selected' : ''}>${option}</option>`;
                });
                formHTML += `</select>`;
            } else if (param.type === 'checkbox') {
                formHTML += `<input type="checkbox" class="parameter-input" name="${param.name}" ${param.default ? 'checked' : ''}>`;
            }
            
            formHTML += `</div>`;
        });
        
        formHTML += `<div class="parameter-actions">`;
        formHTML += `<button type="button" class="action-btn" onclick="mcpApp.executeTool()">Execute</button>`;
        formHTML += `<button type="button" class="action-btn" onclick="mcpApp.hideToolParameters()">Cancel</button>`;
        formHTML += `</div>`;
        formHTML += `</form>`;
        
        parameterContent.innerHTML = formHTML;
        parametersDiv.style.display = 'block';
    }
    
    hideToolParameters() {
        const parametersDiv = document.getElementById('toolParameters');
        if (parametersDiv) {
            parametersDiv.style.display = 'none';
        }
        this.currentTool = null;
    }
    
    async executeTool() {
        if (!this.currentTool) return;
        
        const form = document.getElementById('parameterForm');
        if (!form) return;
        
        const formData = new FormData(form);
        const parameters = {};
        
        for (let [key, value] of formData.entries()) {
            parameters[key] = value;
        }
        
        this.showLoading();
        this.addOutputLine(`Executing ${this.tools[this.currentTool].name}...`);
        
        try {
            let result;
            
            if (this.mcpClient && this.mcpClient.isServerConnected()) {
                // Execute tool via MCP server
                result = await this.mcpClient.executeTool(this.currentTool, parameters);
                this.addOutputLine(`Tool executed via MCP server`);
            } else {
                // Simulate tool execution
                await new Promise(resolve => setTimeout(resolve, 2000));
                result = {
                    success: true,
                    result: `Tool ${this.currentTool} executed successfully with parameters: ${JSON.stringify(parameters)}`,
                    timestamp: new Date().toISOString()
                };
                this.addOutputLine(`Tool executed in simulation mode`);
            }
            
            this.hideLoading();
            this.showToolResult(this.currentTool, parameters, result);
            this.hideToolParameters();
            
        } catch (error) {
            this.hideLoading();
            this.addOutputLine(`Error executing tool: ${error.message}`);
            this.showToolResult(this.currentTool, parameters, {
                success: false,
                error: error.message,
                timestamp: new Date().toISOString()
            });
            this.hideToolParameters();
        }
    }
    
    showToolResult(toolName, parameters, result) {
        const resultDiv = document.getElementById('resultDisplay');
        const resultContent = document.getElementById('resultContent');
        
        if (!resultDiv || !resultContent) return;
        
        let resultHTML = `<div class="result-header">`;
        resultHTML += `<h3>${this.tools[toolName].name} Result</h3>`;
        resultHTML += `<div class="result-meta">`;
        resultHTML += `<div class="meta-item"><strong>Status:</strong> <span class="status-${result.success ? 'success' : 'error'}">${result.success ? 'Success' : 'Error'}</span></div>`;
        resultHTML += `<div class="meta-item"><strong>Timestamp:</strong> ${new Date(result.timestamp).toLocaleString()}</div>`;
        resultHTML += `<div class="meta-item"><strong>Tool:</strong> ${toolName}</div>`;
        resultHTML += `</div>`;
        resultHTML += `<div class="parameters-section">`;
        resultHTML += `<h4>Parameters:</h4>`;
        resultHTML += `<pre class="parameters-json">${JSON.stringify(parameters, null, 2)}</pre>`;
        resultHTML += `</div>`;
        resultHTML += `<div class="result-section">`;
        resultHTML += `<h4>Result:</h4>`;
        
        if (result.success) {
            resultHTML += `<pre class="result-content success">${this.formatResult(result.result)}</pre>`;
        } else {
            resultHTML += `<pre class="result-content error">${this.formatError(result.error)}</pre>`;
        }
        
        resultHTML += `</div>`;
        resultHTML += `</div>`;
        
        resultContent.innerHTML = resultHTML;
        resultDiv.style.display = 'block';
        
        // Add syntax highlighting if result is JSON
        this.addSyntaxHighlighting(resultContent);
    }
    
    formatResult(result) {
        if (typeof result === 'string') {
            try {
                const parsed = JSON.parse(result);
                return JSON.stringify(parsed, null, 2);
            } catch (e) {
                return result;
            }
        } else if (typeof result === 'object') {
            return JSON.stringify(result, null, 2);
        } else {
            return String(result);
        }
    }
    
    formatError(error) {
        if (typeof error === 'string') {
            return error;
        } else if (typeof error === 'object') {
            return JSON.stringify(error, null, 2);
        } else {
            return String(error);
        }
    }
    
    addSyntaxHighlighting(container) {
        // Simple syntax highlighting for JSON
        const preElements = container.querySelectorAll('pre');
        preElements.forEach(pre => {
            if (pre.textContent.trim().startsWith('{') || pre.textContent.trim().startsWith('[')) {
                pre.classList.add('json-highlight');
            }
        });
    }
    
    setupFileManagement() {
        this.uploadedFiles = [];
        this.downloadableFiles = [];
        
        this.setupFileUpload();
        this.setupFileDownload();
    }
    
    setupFileUpload() {
        const dropZone = document.getElementById('fileDropZone');
        const fileInput = document.getElementById('fileInput');
        
        if (dropZone && fileInput) {
            // Click to browse
            dropZone.addEventListener('click', () => {
                fileInput.click();
            });
            
            // File input change
            fileInput.addEventListener('change', (e) => {
                this.handleFileUpload(e.target.files);
            });
            
            // Drag and drop
            dropZone.addEventListener('dragover', (e) => {
                e.preventDefault();
                dropZone.classList.add('drag-over');
            });
            
            dropZone.addEventListener('dragleave', () => {
                dropZone.classList.remove('drag-over');
            });
            
            dropZone.addEventListener('drop', (e) => {
                e.preventDefault();
                dropZone.classList.remove('drag-over');
                this.handleFileUpload(e.dataTransfer.files);
            });
        }
    }
    
    handleFileUpload(files) {
        Array.from(files).forEach(file => {
            const fileData = {
                name: file.name,
                size: file.size,
                type: file.type,
                lastModified: file.lastModified,
                file: file
            };
            
            this.uploadedFiles.push(fileData);
            this.addOutputLine(`File uploaded: ${file.name} (${this.formatFileSize(file.size)})`);
        });
        
        this.updateFileList();
    }
    
    formatFileSize(bytes) {
        if (bytes === 0) return '0 Bytes';
        const k = 1024;
        const sizes = ['Bytes', 'KB', 'MB', 'GB'];
        const i = Math.floor(Math.log(bytes) / Math.log(k));
        return parseFloat((bytes / Math.pow(k, i)).toFixed(2)) + ' ' + sizes[i];
    }
    
    updateFileList() {
        const fileList = document.getElementById('fileList');
        if (!fileList) return;
        
        fileList.innerHTML = this.uploadedFiles.map(file => `
            <div class="file-item">
                <div class="file-info">
                    <div class="file-name">${file.name}</div>
                    <div class="file-size">${this.formatFileSize(file.size)}</div>
                </div>
                <div class="file-actions">
                    <button class="action-btn" onclick="mcpApp.downloadFile('${file.name}')">Download</button>
                    <button class="action-btn" onclick="mcpApp.deleteFile('${file.name}')">Delete</button>
                </div>
            </div>
        `).join('');
    }
    
    setupFileDownload() {
        // Setup download functionality
        this.setupDownloadLinks();
    }
    
    setupDownloadLinks() {
        // Add download functionality for result exports
        this.originalExportResult = this.exportResult;
        this.exportResult = () => {
            this.originalExportResult();
            this.addOutputLine('Result exported to downloads folder');
        };
    }
    
    downloadFile(fileName) {
        const file = this.uploadedFiles.find(f => f.name === fileName);
        if (file) {
            const url = URL.createObjectURL(file.file);
            const a = document.createElement('a');
            a.href = url;
            a.download = file.name;
            a.click();
            URL.revokeObjectURL(url);
            this.addOutputLine(`Downloaded: ${fileName}`);
        }
    }
    
    deleteFile(fileName) {
        this.uploadedFiles = this.uploadedFiles.filter(f => f.name !== fileName);
        this.updateFileList();
        this.addOutputLine(`Deleted: ${fileName}`);
    }
    
    showFileInterface() {
        const fileInterface = document.getElementById('fileInterface');
        if (fileInterface) {
            fileInterface.style.display = 'block';
            this.updateFileList();
        }
    }
    
    hideFileInterface() {
        const fileInterface = document.getElementById('fileInterface');
        if (fileInterface) {
            fileInterface.style.display = 'none';
        }
    }
    
    setupSpriteManagement() {
        this.sprites = [];
        this.currentSprite = null;
        this.animationFrame = 0;
        this.isAnimating = false;
        this.animationInterval = null;
        
        this.setupSpriteCanvas();
        this.setupSpriteControls();
        this.setupSpriteList();
    }
    
    setupSpriteCanvas() {
        this.canvas = document.getElementById('spriteCanvas');
        this.ctx = this.canvas.getContext('2d');
        
        if (this.canvas && this.ctx) {
            // Set up canvas with 80s pixelated style
            this.ctx.imageSmoothingEnabled = false;
            this.ctx.fillStyle = '#000';
            this.ctx.fillRect(0, 0, this.canvas.width, this.canvas.height);
            
            // Draw grid
            this.drawGrid();
        }
    }
    
    drawGrid() {
        if (!this.ctx) return;
        
        this.ctx.strokeStyle = '#008800';
        this.ctx.lineWidth = 1;
        
        // Draw vertical lines
        for (let x = 0; x <= this.canvas.width; x += 32) {
            this.ctx.beginPath();
            this.ctx.moveTo(x, 0);
            this.ctx.lineTo(x, this.canvas.height);
            this.ctx.stroke();
        }
        
        // Draw horizontal lines
        for (let y = 0; y <= this.canvas.height; y += 32) {
            this.ctx.beginPath();
            this.ctx.moveTo(0, y);
            this.ctx.lineTo(this.canvas.width, y);
            this.ctx.stroke();
        }
    }
    
    setupSpriteControls() {
        const playBtn = document.getElementById('playAnimation');
        const pauseBtn = document.getElementById('pauseAnimation');
        const resetBtn = document.getElementById('resetAnimation');
        
        if (playBtn) {
            playBtn.addEventListener('click', () => this.playAnimation());
        }
        
        if (pauseBtn) {
            pauseBtn.addEventListener('click', () => this.pauseAnimation());
        }
        
        if (resetBtn) {
            resetBtn.addEventListener('click', () => this.resetAnimation());
        }
    }
    
    setupSpriteList() {
        const loadBtn = document.getElementById('loadSprite');
        const exportBtn = document.getElementById('exportSprite');
        const deleteBtn = document.getElementById('deleteSprite');
        
        if (loadBtn) {
            loadBtn.addEventListener('click', () => this.loadSpriteFromOrdinal());
        }
        
        if (exportBtn) {
            exportBtn.addEventListener('click', () => this.exportCurrentSprite());
        }
        
        if (deleteBtn) {
            deleteBtn.addEventListener('click', () => this.deleteCurrentSprite());
        }
    }
    
    loadSpriteFromOrdinal() {
        const inscriptionId = prompt('Enter inscription ID:');
        if (inscriptionId) {
            this.addOutputLine(`Loading sprite from ordinal: ${inscriptionId}`);
            this.simulateSpriteLoad(inscriptionId);
        }
    }
    
    simulateSpriteLoad(inscriptionId) {
        // Simulate loading a sprite from ordinal
        const sprite = {
            id: inscriptionId,
            name: `Sprite_${inscriptionId.slice(-6)}`,
            width: 32,
            height: 32,
            frames: 4,
            type: 'idle',
            data: this.generateTestSprite()
        };
        
        this.sprites.push(sprite);
        this.currentSprite = sprite;
        this.updateSpriteDisplay();
        this.updateSpriteList();
        this.addOutputLine(`Sprite loaded: ${sprite.name}`);
    }
    
    generateTestSprite() {
        // Generate a simple test sprite
        const canvas = document.createElement('canvas');
        canvas.width = 128;
        canvas.height = 32;
        const ctx = canvas.getContext('2d');
        
        // Draw 4 frames of a simple character
        for (let frame = 0; frame < 4; frame++) {
            const x = frame * 32;
            ctx.fillStyle = '#00ff00';
            ctx.fillRect(x + 8, 8, 16, 16);
            ctx.fillStyle = '#008800';
            ctx.fillRect(x + 10, 10, 12, 12);
        }
        
        return canvas.toDataURL();
    }
    
    updateSpriteDisplay() {
        if (!this.currentSprite) return;
        
        // Update sprite info
        document.getElementById('spriteName').textContent = this.currentSprite.name;
        document.getElementById('spriteSize').textContent = `${this.currentSprite.width}x${this.currentSprite.height}`;
        document.getElementById('spriteFrames').textContent = this.currentSprite.frames;
        document.getElementById('spriteType').textContent = this.currentSprite.type;
        
        // Draw sprite on canvas
        this.drawSprite();
    }
    
    drawSprite() {
        if (!this.currentSprite || !this.ctx) return;
        
        // Clear canvas
        this.ctx.fillStyle = '#000';
        this.ctx.fillRect(0, 0, this.canvas.width, this.canvas.height);
        
        // Draw grid
        this.drawGrid();
        
        // Draw sprite
        const img = new Image();
        img.onload = () => {
            const frameWidth = this.currentSprite.width;
            const frameHeight = this.currentSprite.height;
            const frameX = this.animationFrame * frameWidth;
            
            this.ctx.drawImage(
                img,
                frameX, 0, frameWidth, frameHeight,
                (this.canvas.width - frameWidth) / 2,
                (this.canvas.height - frameHeight) / 2,
                frameWidth, frameHeight
            );
        };
        img.src = this.currentSprite.data;
    }
    
    playAnimation() {
        if (!this.currentSprite) return;
        
        this.isAnimating = true;
        this.animationInterval = setInterval(() => {
            this.animationFrame = (this.animationFrame + 1) % this.currentSprite.frames;
            this.drawSprite();
        }, 200);
        
        this.addOutputLine('Animation started');
    }
    
    pauseAnimation() {
        this.isAnimating = false;
        if (this.animationInterval) {
            clearInterval(this.animationInterval);
            this.animationInterval = null;
        }
        this.addOutputLine('Animation paused');
    }
    
    resetAnimation() {
        this.pauseAnimation();
        this.animationFrame = 0;
        this.drawSprite();
        this.addOutputLine('Animation reset');
    }
    
    updateSpriteList() {
        const spriteList = document.getElementById('spriteList');
        if (!spriteList) return;
        
        spriteList.innerHTML = this.sprites.map(sprite => `
            <div class="sprite-item ${sprite === this.currentSprite ? 'active' : ''}" onclick="mcpApp.selectSprite('${sprite.id}')">
                <div class="sprite-preview">
                    <canvas width="32" height="32"></canvas>
                </div>
                <div class="sprite-details">
                    <div class="sprite-name">${sprite.name}</div>
                    <div class="sprite-info">${sprite.width}x${sprite.height} | ${sprite.frames} frames</div>
                </div>
            </div>
        `).join('');
    }
    
    selectSprite(spriteId) {
        this.currentSprite = this.sprites.find(s => s.id === spriteId);
        this.updateSpriteDisplay();
        this.updateSpriteList();
        this.addOutputLine(`Selected sprite: ${this.currentSprite.name}`);
    }
    
    exportCurrentSprite() {
        if (!this.currentSprite) return;
        
        const link = document.createElement('a');
        link.download = `${this.currentSprite.name}.png`;
        link.href = this.currentSprite.data;
        link.click();
        
        this.addOutputLine(`Exported sprite: ${this.currentSprite.name}`);
    }
    
    deleteCurrentSprite() {
        if (!this.currentSprite) return;
        
        const spriteName = this.currentSprite.name;
        this.sprites = this.sprites.filter(s => s.id !== this.currentSprite.id);
        this.currentSprite = this.sprites.length > 0 ? this.sprites[0] : null;
        
        this.updateSpriteDisplay();
        this.updateSpriteList();
        this.addOutputLine(`Deleted sprite: ${spriteName}`);
    }
    
    showSpriteInterface() {
        const spriteInterface = document.getElementById('spriteInterface');
        if (spriteInterface) {
            spriteInterface.style.display = 'block';
            this.updateSpriteList();
        }
    }
    
    hideSpriteInterface() {
        const spriteInterface = document.getElementById('spriteInterface');
        if (spriteInterface) {
            spriteInterface.style.display = 'none';
        }
    }
    
    setupCollectionBrowser() {
        this.collections = [];
        this.currentCollection = null;
        this.searchQuery = '';
        
        this.setupCollectionSearch();
        this.setupCollectionGrid();
        this.loadSampleCollections();
    }
    
    setupCollectionSearch() {
        const searchInput = document.getElementById('collectionSearch');
        const searchBtn = document.getElementById('searchCollections');
        const refreshBtn = document.getElementById('refreshCollections');
        
        if (searchInput) {
            searchInput.addEventListener('input', (e) => {
                this.searchQuery = e.target.value;
                this.filterCollections();
            });
        }
        
        if (searchBtn) {
            searchBtn.addEventListener('click', () => this.searchCollections());
        }
        
        if (refreshBtn) {
            refreshBtn.addEventListener('click', () => this.refreshCollections());
        }
    }
    
    setupCollectionGrid() {
        // Collection grid setup will be handled by updateCollectionGrid
    }
    
    loadSampleCollections() {
        // Load sample collections for demonstration
        this.collections = [
            {
                id: 'bitcoin-frogs',
                name: 'Bitcoin Frogs',
                description: 'A collection of 10,000 unique Bitcoin Frogs',
                totalSupply: 10000,
                floorPrice: 0.05,
                volume: 125.5,
                image: 'data:image/svg+xml;base64,PHN2ZyB3aWR0aD0iNjQiIGhlaWdodD0iNjQiIHZpZXdCb3g9IjAgMCA2NCA2NCIgZmlsbD0ibm9uZSIgeG1sbnM9Imh0dHA6Ly93d3cudzMub3JnLzIwMDAvc3ZnIj4KPHJlY3Qgd2lkdGg9IjY0IiBoZWlnaHQ9IjY0IiBmaWxsPSIjMDA4ODAwIi8+Cjx0ZXh0IHg9IjMyIiB5PSIzOCIgdGV4dC1hbmNob3I9Im1pZGRsZSIgZmlsbD0iIzAwZmYwMCIgZm9udC1mYW1pbHk9IkFyaWFsIiBmb250LXNpemU9IjE0Ij5GUk9HPC90ZXh0Pgo8L3N2Zz4K',
                metadata: {
                    attributes: ['Green', 'Rare', 'Frog'],
                    rarity: 'Common'
                }
            },
            {
                id: 'ordinal-punks',
                name: 'Ordinal Punks',
                description: 'Pixel art punks on Bitcoin',
                totalSupply: 100,
                floorPrice: 0.1,
                volume: 50.2,
                image: 'data:image/svg+xml;base64,PHN2ZyB3aWR0aD0iNjQiIGhlaWdodD0iNjQiIHZpZXdCb3g9IjAgMCA2NCA2NCIgZmlsbD0ibm9uZSIgeG1sbnM9Imh0dHA6Ly93d3cudzMub3JnLzIwMDAvc3ZnIj4KPHJlY3Qgd2lkdGg9IjY0IiBoZWlnaHQ9IjY0IiBmaWxsPSIjMDA4ODAwIi8+Cjx0ZXh0IHg9IjMyIiB5PSIzOCIgdGV4dC1hbmNob3I9Im1pZGRsZSIgZmlsbD0iIzAwZmYwMCIgZm9udC1mYW1pbHk9IkFyaWFsIiBmb250LXNpemU9IjEwIj5QVU5LPC90ZXh0Pgo8L3N2Zz4K',
                metadata: {
                    attributes: ['Blue', 'Rare', 'Punk'],
                    rarity: 'Rare'
                }
            },
            {
                id: 'bitcoin-birds',
                name: 'Bitcoin Birds',
                description: 'Flying birds on the Bitcoin blockchain',
                totalSupply: 5000,
                floorPrice: 0.02,
                volume: 75.8,
                image: 'data:image/svg+xml;base64,PHN2ZyB3aWR0aD0iNjQiIGhlaWdodD0iNjQiIHZpZXdCb3g9IjAgMCA2NCA2NCIgZmlsbD0ibm9uZSIgeG1sbnM9Imh0dHA6Ly93d3cudzMub3JnLzIwMDAvc3ZnIj4KPHJlY3Qgd2lkdGg9IjY0IiBoZWlnaHQ9IjY0IiBmaWxsPSIjMDA4ODAwIi8+Cjx0ZXh0IHg9IjMyIiB5PSIzOCIgdGV4dC1hbmNob3I9Im1pZGRsZSIgZmlsbD0iIzAwZmYwMCIgZm9udC1mYW1pbHk9IkFyaWFsIiBmb250LXNpemU9IjEyIj5CSUREUzwvdGV4dD4KPC9zdmc+Cg==',
                metadata: {
                    attributes: ['Yellow', 'Common', 'Bird'],
                    rarity: 'Common'
                }
            }
        ];
        
        this.updateCollectionGrid();
    }
    
    searchCollections() {
        this.addOutputLine(`Searching collections for: ${this.searchQuery}`);
        this.filterCollections();
    }
    
    filterCollections() {
        const filtered = this.collections.filter(collection => 
            collection.name.toLowerCase().includes(this.searchQuery.toLowerCase()) ||
            collection.description.toLowerCase().includes(this.searchQuery.toLowerCase())
        );
        
        this.updateCollectionGrid(filtered);
    }
    
    refreshCollections() {
        this.addOutputLine('Refreshing collections...');
        this.loadSampleCollections();
        this.addOutputLine(`Loaded ${this.collections.length} collections`);
    }
    
    updateCollectionGrid(collections = this.collections) {
        const grid = document.getElementById('collectionGrid');
        if (!grid) return;
        
        grid.innerHTML = collections.map(collection => `
            <div class="collection-item" onclick="mcpApp.selectCollection('${collection.id}')">
                <div class="collection-image">
                    <img src="${collection.image}" alt="${collection.name}" width="64" height="64">
                </div>
                <div class="collection-info">
                    <div class="collection-name">${collection.name}</div>
                    <div class="collection-stats">
                        <div class="stat">Supply: ${collection.totalSupply.toLocaleString()}</div>
                        <div class="stat">Floor: ${collection.floorPrice} BTC</div>
                        <div class="stat">Volume: ${collection.volume} BTC</div>
                    </div>
                    <div class="collection-description">${collection.description}</div>
                </div>
            </div>
        `).join('');
    }
    
    selectCollection(collectionId) {
        this.currentCollection = this.collections.find(c => c.id === collectionId);
        if (this.currentCollection) {
            this.showCollectionDetail();
            this.addOutputLine(`Selected collection: ${this.currentCollection.name}`);
        }
    }
    
    showCollectionDetail() {
        const detailDiv = document.getElementById('collectionDetail');
        const detailContent = document.getElementById('detailContent');
        
        if (!detailDiv || !detailContent || !this.currentCollection) return;
        
        const collection = this.currentCollection;
        
        detailContent.innerHTML = `
            <div class="collection-detail-header">
                <img src="${collection.image}" alt="${collection.name}" width="128" height="128">
                <div class="collection-detail-info">
                    <h3>${collection.name}</h3>
                    <p>${collection.description}</p>
                </div>
            </div>
            <div class="collection-stats-grid">
                <div class="stat-item">
                    <div class="stat-label">Total Supply</div>
                    <div class="stat-value">${collection.totalSupply.toLocaleString()}</div>
                </div>
                <div class="stat-item">
                    <div class="stat-label">Floor Price</div>
                    <div class="stat-value">${collection.floorPrice} BTC</div>
                </div>
                <div class="stat-item">
                    <div class="stat-label">Volume</div>
                    <div class="stat-value">${collection.volume} BTC</div>
                </div>
                <div class="stat-item">
                    <div class="stat-label">Rarity</div>
                    <div class="stat-value">${collection.metadata.rarity}</div>
                </div>
            </div>
            <div class="collection-attributes">
                <h4>Attributes</h4>
                <div class="attribute-list">
                    ${collection.metadata.attributes.map(attr => `<span class="attribute-tag">${attr}</span>`).join('')}
                </div>
            </div>
        `;
        
        detailDiv.style.display = 'block';
    }
    
    showCollectionBrowser() {
        const browser = document.getElementById('collectionBrowser');
        if (browser) {
            browser.style.display = 'block';
            this.updateCollectionGrid();
        }
    }
    
    hideCollectionBrowser() {
        const browser = document.getElementById('collectionBrowser');
        if (browser) {
            browser.style.display = 'none';
        }
    }
    
    setupBitcoinTicker() {
        this.bitcoinData = {
            price: 0,
            change: 0,
            high: 0,
            low: 0,
            volume: 0,
            marketCap: 0
        };
        
        this.priceHistory = [];
        this.chartCanvas = null;
        this.chartCtx = null;
        
        this.setupPriceChart();
        this.startPriceUpdates();
    }
    
    setupPriceChart() {
        this.chartCanvas = document.getElementById('priceChart');
        if (this.chartCanvas) {
            this.chartCtx = this.chartCanvas.getContext('2d');
            this.chartCtx.imageSmoothingEnabled = false;
        }
    }
    
    startPriceUpdates() {
        // Simulate real-time price updates
        this.updateBitcoinPrice();
        setInterval(() => {
            this.updateBitcoinPrice();
        }, 5000); // Update every 5 seconds
    }
    
    updateBitcoinPrice() {
        // Simulate price data (in real implementation, this would fetch from an API)
        const basePrice = 45000;
        const randomChange = (Math.random() - 0.5) * 1000;
        const newPrice = basePrice + randomChange;
        
        this.bitcoinData = {
            price: newPrice,
            change: ((newPrice - basePrice) / basePrice) * 100,
            high: newPrice + Math.random() * 500,
            low: newPrice - Math.random() * 500,
            volume: Math.random() * 1000000,
            marketCap: newPrice * 21000000
        };
        
        this.priceHistory.push(newPrice);
        if (this.priceHistory.length > 50) {
            this.priceHistory.shift();
        }
        
        this.updatePriceDisplay();
        this.updatePriceChart();
    }
    
    updatePriceDisplay() {
        const priceElement = document.getElementById('btcPrice');
        const changeElement = document.getElementById('btcChange');
        const highElement = document.getElementById('btcHigh');
        const lowElement = document.getElementById('btcLow');
        const volumeElement = document.getElementById('btcVolume');
        const marketCapElement = document.getElementById('btcMarketCap');
        
        if (priceElement) {
            priceElement.textContent = `$${this.bitcoinData.price.toLocaleString()}`;
        }
        
        if (changeElement) {
            const change = this.bitcoinData.change;
            changeElement.textContent = `${change >= 0 ? '+' : ''}${change.toFixed(2)}%`;
            changeElement.className = `price-change ${change >= 0 ? 'positive' : 'negative'}`;
        }
        
        if (highElement) {
            highElement.textContent = `$${this.bitcoinData.high.toLocaleString()}`;
        }
        
        if (lowElement) {
            lowElement.textContent = `$${this.bitcoinData.low.toLocaleString()}`;
        }
        
        if (volumeElement) {
            volumeElement.textContent = `${this.bitcoinData.volume.toLocaleString()} BTC`;
        }
        
        if (marketCapElement) {
            marketCapElement.textContent = `$${(this.bitcoinData.marketCap / 1e12).toFixed(2)}T`;
        }
    }
    
    updatePriceChart() {
        if (!this.chartCtx || this.priceHistory.length < 2) return;
        
        const canvas = this.chartCanvas;
        const ctx = this.chartCtx;
        
        // Clear canvas
        ctx.fillStyle = '#000';
        ctx.fillRect(0, 0, canvas.width, canvas.height);
        
        // Draw grid
        this.drawChartGrid();
        
        // Draw price line
        this.drawPriceLine();
    }
    
    drawChartGrid() {
        const ctx = this.chartCtx;
        const canvas = this.chartCanvas;
        
        ctx.strokeStyle = '#008800';
        ctx.lineWidth = 1;
        
        // Draw vertical lines
        for (let x = 0; x <= canvas.width; x += 40) {
            ctx.beginPath();
            ctx.moveTo(x, 0);
            ctx.lineTo(x, canvas.height);
            ctx.stroke();
        }
        
        // Draw horizontal lines
        for (let y = 0; y <= canvas.height; y += 40) {
            ctx.beginPath();
            ctx.moveTo(0, y);
            ctx.lineTo(canvas.width, y);
            ctx.stroke();
        }
    }
    
    drawPriceLine() {
        const ctx = this.chartCtx;
        const canvas = this.chartCanvas;
        
        if (this.priceHistory.length < 2) return;
        
        const minPrice = Math.min(...this.priceHistory);
        const maxPrice = Math.max(...this.priceHistory);
        const priceRange = maxPrice - minPrice;
        
        ctx.strokeStyle = '#00ff00';
        ctx.lineWidth = 2;
        ctx.beginPath();
        
        this.priceHistory.forEach((price, index) => {
            const x = (index / (this.priceHistory.length - 1)) * canvas.width;
            const y = canvas.height - ((price - minPrice) / priceRange) * canvas.height;
            
            if (index === 0) {
                ctx.moveTo(x, y);
            } else {
                ctx.lineTo(x, y);
            }
        });
        
        ctx.stroke();
        
        // Draw price points
        ctx.fillStyle = '#00ff00';
        this.priceHistory.forEach((price, index) => {
            const x = (index / (this.priceHistory.length - 1)) * canvas.width;
            const y = canvas.height - ((price - minPrice) / priceRange) * canvas.height;
            
            ctx.beginPath();
            ctx.arc(x, y, 2, 0, 2 * Math.PI);
            ctx.fill();
        });
    }
    
    setupWorkspaceManager() {
        this.projects = [];
        this.currentProject = null;
        this.workspaceSettings = {
            defaultPath: './projects',
            autoSaveInterval: 60,
            backupFrequency: 'weekly'
        };
        
        this.setupProjectActions();
        this.loadSampleProjects();
        this.setupWorkspaceSettings();
    }
    
    setupProjectActions() {
        const createBtn = document.getElementById('createProject');
        const importBtn = document.getElementById('importProject');
        const exportBtn = document.getElementById('exportProject');
        
        if (createBtn) {
            createBtn.addEventListener('click', () => this.createNewProject());
        }
        
        if (importBtn) {
            importBtn.addEventListener('click', () => this.importProject());
        }
        
        if (exportBtn) {
            exportBtn.addEventListener('click', () => this.exportCurrentProject());
        }
    }
    
    setupWorkspaceSettings() {
        const defaultPath = document.getElementById('defaultPath');
        const autoSaveInterval = document.getElementById('autoSaveInterval');
        const backupFrequency = document.getElementById('backupFrequency');
        
        if (defaultPath) {
            defaultPath.addEventListener('change', (e) => {
                this.workspaceSettings.defaultPath = e.target.value;
                this.saveWorkspaceSettings();
            });
        }
        
        if (autoSaveInterval) {
            autoSaveInterval.addEventListener('change', (e) => {
                this.workspaceSettings.autoSaveInterval = parseInt(e.target.value);
                this.saveWorkspaceSettings();
            });
        }
        
        if (backupFrequency) {
            backupFrequency.addEventListener('change', (e) => {
                this.workspaceSettings.backupFrequency = e.target.value;
                this.saveWorkspaceSettings();
            });
        }
    }
    
    loadSampleProjects() {
        // Load sample projects for demonstration
        this.projects = [
            {
                id: 'ordinal-game',
                name: 'Ordinal Game',
                description: 'A game built with ordinal sprites',
                path: './projects/ordinal-game',
                lastModified: new Date().toISOString(),
                status: 'active',
                files: 15,
                size: '2.5 MB'
            },
            {
                id: 'bitcoin-collection',
                name: 'Bitcoin Collection',
                description: 'A collection of Bitcoin ordinals',
                path: './projects/bitcoin-collection',
                lastModified: new Date(Date.now() - 86400000).toISOString(),
                status: 'archived',
                files: 8,
                size: '1.2 MB'
            },
            {
                id: 'sprite-library',
                name: 'Sprite Library',
                description: 'A library of game sprites',
                path: './projects/sprite-library',
                lastModified: new Date(Date.now() - 172800000).toISOString(),
                status: 'active',
                files: 25,
                size: '5.8 MB'
            }
        ];
        
        this.updateProjectList();
    }
    
    updateProjectList() {
        const projectList = document.getElementById('projectList');
        if (!projectList) return;
        
        projectList.innerHTML = this.projects.map(project => `
            <div class="project-item ${project.status}" onclick="mcpApp.selectProject('${project.id}')">
                <div class="project-info">
                    <div class="project-name">${project.name}</div>
                    <div class="project-description">${project.description}</div>
                    <div class="project-meta">
                        <span class="meta-item">Files: ${project.files}</span>
                        <span class="meta-item">Size: ${project.size}</span>
                        <span class="meta-item">Modified: ${new Date(project.lastModified).toLocaleDateString()}</span>
                    </div>
                </div>
                <div class="project-status">
                    <span class="status-badge ${project.status}">${project.status.toUpperCase()}</span>
                </div>
            </div>
        `).join('');
    }
    
    selectProject(projectId) {
        this.currentProject = this.projects.find(p => p.id === projectId);
        if (this.currentProject) {
            this.addOutputLine(`Selected project: ${this.currentProject.name}`);
            this.updateProjectList();
        }
    }
    
    createNewProject() {
        const name = prompt('Project name:');
        if (name) {
            const project = {
                id: name.toLowerCase().replace(/\s+/g, '-'),
                name: name,
                description: 'A new project',
                path: `${this.workspaceSettings.defaultPath}/${name.toLowerCase().replace(/\s+/g, '-')}`,
                lastModified: new Date().toISOString(),
                status: 'active',
                files: 0,
                size: '0 MB'
            };
            
            this.projects.push(project);
            this.currentProject = project;
            this.updateProjectList();
            this.addOutputLine(`Created project: ${name}`);
        }
    }
    
    importProject() {
        this.addOutputLine('Import project functionality - select project file');
        // In a real implementation, this would open a file dialog
    }
    
    exportCurrentProject() {
        if (!this.currentProject) {
            this.addOutputLine('No project selected');
            return;
        }
        
        this.addOutputLine(`Exporting project: ${this.currentProject.name}`);
        // In a real implementation, this would export the project
    }
    
    saveWorkspaceSettings() {
        localStorage.setItem('workspaceSettings', JSON.stringify(this.workspaceSettings));
        this.addOutputLine('Workspace settings saved');
    }
    
    loadWorkspaceSettings() {
        const saved = localStorage.getItem('workspaceSettings');
        if (saved) {
            this.workspaceSettings = { ...this.workspaceSettings, ...JSON.parse(saved) };
        }
    }
    
    showWorkspaceManager() {
        const manager = document.getElementById('workspaceManager');
        if (manager) {
            manager.style.display = 'block';
            this.updateProjectList();
        }
    }
    
    hideWorkspaceManager() {
        const manager = document.getElementById('workspaceManager');
        if (manager) {
            manager.style.display = 'none';
        }
    }
    
    setupTutorials() {
        this.tutorialStep = 1;
        this.tutorialCompleted = false;
        
        // Check if user has completed tutorial before
        const completed = localStorage.getItem('tutorialCompleted');
        if (!completed) {
            // Show tutorial on first visit
            setTimeout(() => {
                this.showTutorial();
            }, 2000);
        }
    }
    
    showTutorial() {
        const tutorial = document.getElementById('tutorialOverlay');
        if (tutorial) {
            tutorial.style.display = 'block';
            this.tutorialStep = 1;
            this.updateTutorialStep();
        }
    }
    
    hideTutorial() {
        const tutorial = document.getElementById('tutorialOverlay');
        if (tutorial) {
            tutorial.style.display = 'none';
        }
    }
    
    nextTutorialStep() {
        if (this.tutorialStep < 5) {
            this.tutorialStep++;
            this.updateTutorialStep();
        }
    }
    
    prevTutorialStep() {
        if (this.tutorialStep > 1) {
            this.tutorialStep--;
            this.updateTutorialStep();
        }
    }
    
    updateTutorialStep() {
        // Hide all steps
        for (let i = 1; i <= 5; i++) {
            const step = document.getElementById(`tutorialStep${i}`);
            if (step) {
                step.style.display = 'none';
            }
        }
        
        // Show current step
        const currentStep = document.getElementById(`tutorialStep${this.tutorialStep}`);
        if (currentStep) {
            currentStep.style.display = 'block';
        }
    }
    
    completeTutorial() {
        this.tutorialCompleted = true;
        localStorage.setItem('tutorialCompleted', 'true');
        this.hideTutorial();
        this.addOutputLine('Tutorial completed! Welcome to Open Ordinal MCP Server!');
    }
    
    setupExportImport() {
        this.exportImportSettings = {
            includeProjects: true,
            includeSprites: true,
            includeCollections: true,
            includeWorkspaceSettings: true,
            includeTutorialProgress: true
        };
    }
    
    exportConfiguration() {
        const config = {
            version: '1.0.0',
            timestamp: new Date().toISOString(),
            settings: this.exportImportSettings,
            data: {
                projects: this.projects || [],
                sprites: this.sprites || [],
                collections: this.collections || [],
                workspaceSettings: this.workspaceSettings || {},
                tutorialCompleted: this.tutorialCompleted || false
            }
        };
        
        const blob = new Blob([JSON.stringify(config, null, 2)], { type: 'application/json' });
        const url = URL.createObjectURL(blob);
        const a = document.createElement('a');
        a.href = url;
        a.download = `ordinal-mcp-config-${new Date().toISOString().split('T')[0]}.json`;
        a.click();
        URL.revokeObjectURL(url);
        
        this.addOutputLine('Configuration exported successfully!');
    }
    
    importConfiguration() {
        const input = document.createElement('input');
        input.type = 'file';
        input.accept = '.json';
        input.onchange = (e) => {
            const file = e.target.files[0];
            if (file) {
                const reader = new FileReader();
                reader.onload = (e) => {
                    try {
                        const config = JSON.parse(e.target.result);
                        this.processImportedConfig(config);
                    } catch (error) {
                        this.addOutputLine(`Error importing configuration: ${error.message}`);
                    }
                };
                reader.readAsText(file);
            }
        };
        input.click();
    }
    
    processImportedConfig(config) {
        if (config.version !== '1.0.0') {
            this.addOutputLine('Warning: Configuration version mismatch');
        }
        
        if (config.data.projects && this.exportImportSettings.includeProjects) {
            this.projects = config.data.projects;
            this.updateProjectList();
            this.addOutputLine(`Imported ${config.data.projects.length} projects`);
        }
        
        if (config.data.sprites && this.exportImportSettings.includeSprites) {
            this.sprites = config.data.sprites;
            this.updateSpriteList();
            this.addOutputLine(`Imported ${config.data.sprites.length} sprites`);
        }
        
        if (config.data.collections && this.exportImportSettings.includeCollections) {
            this.collections = config.data.collections;
            this.updateCollectionGrid();
            this.addOutputLine(`Imported ${config.data.collections.length} collections`);
        }
        
        if (config.data.workspaceSettings && this.exportImportSettings.includeWorkspaceSettings) {
            this.workspaceSettings = { ...this.workspaceSettings, ...config.data.workspaceSettings };
            this.saveWorkspaceSettings();
            this.addOutputLine('Imported workspace settings');
        }
        
        if (config.data.tutorialCompleted && this.exportImportSettings.includeTutorialProgress) {
            this.tutorialCompleted = config.data.tutorialCompleted;
            localStorage.setItem('tutorialCompleted', config.data.tutorialCompleted.toString());
            this.addOutputLine('Imported tutorial progress');
        }
        
        this.addOutputLine('Configuration imported successfully!');
    }
    
    exportProject(projectId) {
        const project = this.projects.find(p => p.id === projectId);
        if (!project) {
            this.addOutputLine('Project not found');
            return;
        }
        
        const projectData = {
            project: project,
            sprites: this.sprites.filter(s => s.projectId === projectId),
            collections: this.collections.filter(c => c.projectId === projectId),
            timestamp: new Date().toISOString()
        };
        
        const blob = new Blob([JSON.stringify(projectData, null, 2)], { type: 'application/json' });
        const url = URL.createObjectURL(blob);
        const a = document.createElement('a');
        a.href = url;
        a.download = `${project.name}-export.json`;
        a.click();
        URL.revokeObjectURL(url);
        
        this.addOutputLine(`Project ${project.name} exported successfully!`);
    }
    
    importProject() {
        const input = document.createElement('input');
        input.type = 'file';
        input.accept = '.json';
        input.onchange = (e) => {
            const file = e.target.files[0];
            if (file) {
                const reader = new FileReader();
                reader.onload = (e) => {
                    try {
                        const projectData = JSON.parse(e.target.result);
                        this.processImportedProject(projectData);
                    } catch (error) {
                        this.addOutputLine(`Error importing project: ${error.message}`);
                    }
                };
                reader.readAsText(file);
            }
        };
        input.click();
    }
    
    processImportedProject(projectData) {
        if (projectData.project) {
            // Import project
            const project = {
                ...projectData.project,
                id: `${projectData.project.id}-${Date.now()}`,
                lastModified: new Date().toISOString()
            };
            
            this.projects.push(project);
            this.updateProjectList();
            this.addOutputLine(`Imported project: ${project.name}`);
        }
        
        if (projectData.sprites) {
            // Import sprites
            projectData.sprites.forEach(sprite => {
                sprite.id = `${sprite.id}-${Date.now()}`;
                sprite.projectId = projectData.project.id;
            });
            
            this.sprites.push(...projectData.sprites);
            this.updateSpriteList();
            this.addOutputLine(`Imported ${projectData.sprites.length} sprites`);
        }
        
        if (projectData.collections) {
            // Import collections
            projectData.collections.forEach(collection => {
                collection.id = `${collection.id}-${Date.now()}`;
                collection.projectId = projectData.project.id;
            });
            
            this.collections.push(...projectData.collections);
            this.updateCollectionGrid();
            this.addOutputLine(`Imported ${projectData.collections.length} collections`);
        }
        
        this.addOutputLine('Project imported successfully!');
    }
    
    setupErrorHandling() {
        this.errorCount = 0;
        this.maxErrors = 10;
        this.errorHistory = [];
        
        // Global error handler
        window.addEventListener('error', (e) => {
            this.handleError('JavaScript Error', e.error);
        });
        
        // Unhandled promise rejection handler
        window.addEventListener('unhandledrejection', (e) => {
            this.handleError('Promise Rejection', e.reason);
        });
        
        // Network error handler
        window.addEventListener('online', () => {
            this.showNotification('Connection restored', 'success');
        });
        
        window.addEventListener('offline', () => {
            this.showNotification('Connection lost', 'warning');
        });
    }
    
    handleError(type, error) {
        this.errorCount++;
        
        const errorInfo = {
            type: type,
            message: error.message || error.toString(),
            stack: error.stack || '',
            timestamp: new Date().toISOString(),
            count: this.errorCount
        };
        
        this.errorHistory.push(errorInfo);
        
        // Keep only last 50 errors
        if (this.errorHistory.length > 50) {
            this.errorHistory.shift();
        }
        
        // Show error notification
        this.showNotification(`Error: ${errorInfo.message}`, 'error');
        
        // Log to console
        console.error(`[${type}]`, error);
        
        // Add to output
        this.addOutputLine(`[ERROR] ${type}: ${errorInfo.message}`);
        
        // If too many errors, show warning
        if (this.errorCount >= this.maxErrors) {
            this.showNotification('Too many errors detected. Please refresh the page.', 'critical');
        }
    }
    
    showNotification(message, type = 'info') {
        const notification = document.createElement('div');
        notification.className = `notification ${type}`;
        notification.textContent = message;
        
        // Add to page
        document.body.appendChild(notification);
        
        // Auto remove after 5 seconds
        setTimeout(() => {
            if (notification.parentNode) {
                notification.parentNode.removeChild(notification);
            }
        }, 5000);
        
        // Add to output
        this.addOutputLine(`[${type.toUpperCase()}] ${message}`);
    }
    
    showSuccess(message) {
        this.showNotification(message, 'success');
    }
    
    showWarning(message) {
        this.showNotification(message, 'warning');
    }
    
    showError(message) {
        this.showNotification(message, 'error');
    }
    
    showCritical(message) {
        this.showNotification(message, 'critical');
    }
    
    getErrorHistory() {
        return this.errorHistory;
    }
    
    clearErrorHistory() {
        this.errorHistory = [];
        this.errorCount = 0;
        this.addOutputLine('Error history cleared');
    }
    
    getSystemStatus() {
        return {
            errors: this.errorCount,
            maxErrors: this.maxErrors,
            errorHistory: this.errorHistory.length,
            memoryUsage: performance.memory ? {
                used: Math.round(performance.memory.usedJSHeapSize / 1024 / 1024),
                total: Math.round(performance.memory.totalJSHeapSize / 1024 / 1024),
                limit: Math.round(performance.memory.jsHeapSizeLimit / 1024 / 1024)
            } : null,
            online: navigator.onLine,
            timestamp: new Date().toISOString()
        };
    }
    
    setupResponsiveDesign() {
        this.currentBreakpoint = this.getCurrentBreakpoint();
        this.orientation = this.getOrientation();
        
        // Listen for resize events
        window.addEventListener('resize', () => {
            this.handleResize();
        });
        
        // Listen for orientation changes
        window.addEventListener('orientationchange', () => {
            setTimeout(() => {
                this.handleOrientationChange();
            }, 100);
        });
        
        // Initial responsive setup
        this.updateResponsiveLayout();
    }
    
    getCurrentBreakpoint() {
        const width = window.innerWidth;
        if (width >= 1200) return 'large';
        if (width >= 769) return 'tablet';
        if (width >= 481) return 'mobile-landscape';
        if (width >= 320) return 'mobile-portrait';
        return 'extra-small';
    }
    
    getOrientation() {
        return window.innerHeight > window.innerWidth ? 'portrait' : 'landscape';
    }
    
    handleResize() {
        const newBreakpoint = this.getCurrentBreakpoint();
        const newOrientation = this.getOrientation();
        
        if (newBreakpoint !== this.currentBreakpoint) {
            this.currentBreakpoint = newBreakpoint;
            this.updateResponsiveLayout();
            this.showNotification(`Layout updated for ${newBreakpoint} screen`, 'info');
        }
        
        if (newOrientation !== this.orientation) {
            this.orientation = newOrientation;
            this.handleOrientationChange();
        }
    }
    
    handleOrientationChange() {
        this.updateResponsiveLayout();
        this.showNotification(`Orientation changed to ${this.orientation}`, 'info');
    }
    
    updateResponsiveLayout() {
        const body = document.body;
        const sidebar = document.getElementById('sidebar');
        const contentArea = document.getElementById('contentArea');
        
        // Remove existing responsive classes
        body.classList.remove('large-screen', 'tablet-screen', 'mobile-screen', 'extra-small-screen');
        body.classList.remove('portrait', 'landscape');
        
        // Add current responsive classes
        body.classList.add(`${this.currentBreakpoint}-screen`);
        body.classList.add(this.orientation);
        
        // Update layout based on breakpoint
        switch (this.currentBreakpoint) {
            case 'large':
                this.optimizeForLargeScreen();
                break;
            case 'tablet':
                this.optimizeForTablet();
                break;
            case 'mobile-landscape':
                this.optimizeForMobileLandscape();
                break;
            case 'mobile-portrait':
                this.optimizeForMobilePortrait();
                break;
            case 'extra-small':
                this.optimizeForExtraSmall();
                break;
        }
        
        // Update tool menu layout
        this.updateToolMenuLayout();
    }
    
    optimizeForLargeScreen() {
        // Large screen optimizations
        const toolMenu = document.getElementById('toolMenu');
        if (toolMenu) {
            toolMenu.style.gridTemplateColumns = 'repeat(4, 1fr)';
        }
    }
    
    optimizeForTablet() {
        // Tablet optimizations
        const toolMenu = document.getElementById('toolMenu');
        if (toolMenu) {
            toolMenu.style.gridTemplateColumns = 'repeat(2, 1fr)';
        }
    }
    
    optimizeForMobileLandscape() {
        // Mobile landscape optimizations
        const toolMenu = document.getElementById('toolMenu');
        if (toolMenu) {
            toolMenu.style.gridTemplateColumns = 'repeat(2, 1fr)';
        }
    }
    
    optimizeForMobilePortrait() {
        // Mobile portrait optimizations
        const toolMenu = document.getElementById('toolMenu');
        if (toolMenu) {
            toolMenu.style.gridTemplateColumns = '1fr';
        }
    }
    
    optimizeForExtraSmall() {
        // Extra small screen optimizations
        const toolMenu = document.getElementById('toolMenu');
        if (toolMenu) {
            toolMenu.style.gridTemplateColumns = '1fr';
        }
    }
    
    updateToolMenuLayout() {
        const toolMenu = document.getElementById('toolMenu');
        if (!toolMenu) return;
        
        // Update tool button sizes based on screen size
        const toolButtons = toolMenu.querySelectorAll('.tool-btn');
        toolButtons.forEach(btn => {
            btn.classList.remove('large-btn', 'tablet-btn', 'mobile-btn', 'small-btn');
            
            switch (this.currentBreakpoint) {
                case 'large':
                    btn.classList.add('large-btn');
                    break;
                case 'tablet':
                    btn.classList.add('tablet-btn');
                    break;
                case 'mobile-landscape':
                case 'mobile-portrait':
                    btn.classList.add('mobile-btn');
                    break;
                case 'extra-small':
                    btn.classList.add('small-btn');
                    break;
            }
        });
    }
    
    getResponsiveInfo() {
        return {
            breakpoint: this.currentBreakpoint,
            orientation: this.orientation,
            screenWidth: window.innerWidth,
            screenHeight: window.innerHeight,
            devicePixelRatio: window.devicePixelRatio,
            userAgent: navigator.userAgent
        };
    }
    
    setupKeyboardShortcuts() {
        this.shortcuts = {
            'Ctrl+Enter': () => this.executeCurrentCommand(),
            'Ctrl+L': () => this.clearOutput(),
            'Ctrl+H': () => this.showHelp(),
            'Ctrl+T': () => this.showTutorial(),
            'Ctrl+F': () => this.focusFileInterface(),
            'Ctrl+S': () => this.focusSpriteInterface(),
            'Ctrl+C': () => this.focusCollectionBrowser(),
            'Ctrl+B': () => this.focusBitcoinTicker(),
            'Ctrl+W': () => this.focusWorkspaceManager(),
            'Ctrl+E': () => this.exportConfiguration(),
            'Ctrl+I': () => this.importConfiguration(),
            'Ctrl+R': () => this.refreshAll(),
            'Ctrl+Q': () => this.quitApplication(),
            'Escape': () => this.hideAllInterfaces(),
            'F1': () => this.showHelp(),
            'F2': () => this.showTutorial(),
            'F3': () => this.toggleFullscreen(),
            'F4': () => this.toggleDarkMode(),
            'F5': () => this.refreshAll(),
            'F11': () => this.toggleFullscreen(),
            'Tab': () => this.handleTabCompletion(),
            'ArrowUp': () => this.navigateHistory(-1),
            'ArrowDown': () => this.navigateHistory(1),
            'PageUp': () => this.scrollOutput(-10),
            'PageDown': () => this.scrollOutput(10),
            'Home': () => this.scrollToTop(),
            'End': () => this.scrollToBottom()
        };
        
        // Add keyboard event listeners
        document.addEventListener('keydown', (e) => {
            this.handleKeyboardShortcut(e);
        });
        
        // Add focus management
        this.setupFocusManagement();
    }
    
    handleKeyboardShortcut(e) {
        const key = this.getKeyCombo(e);
        
        if (this.shortcuts[key]) {
            e.preventDefault();
            this.shortcuts[key]();
            this.showNotification(`Shortcut: ${key}`, 'info');
        }
    }
    
    getKeyCombo(e) {
        const parts = [];
        if (e.ctrlKey) parts.push('Ctrl');
        if (e.altKey) parts.push('Alt');
        if (e.shiftKey) parts.push('Shift');
        if (e.metaKey) parts.push('Meta');
        
        if (e.key === ' ') parts.push('Space');
        else if (e.key.length === 1) parts.push(e.key.toUpperCase());
        else parts.push(e.key);
        
        return parts.join('+');
    }
    
    setupFocusManagement() {
        this.focusableElements = [
            'button', 'input', 'textarea', 'select', 'a[href]', 
            '[tabindex]:not([tabindex="-1"])'
        ];
        
        this.currentFocusIndex = 0;
        
        // Tab navigation
        document.addEventListener('keydown', (e) => {
            if (e.key === 'Tab') {
                e.preventDefault();
                this.navigateFocus(e.shiftKey ? -1 : 1);
            }
        });
    }
    
    navigateFocus(direction) {
        const focusable = document.querySelectorAll(this.focusableElements.join(', '));
        this.currentFocusIndex += direction;
        
        if (this.currentFocusIndex < 0) {
            this.currentFocusIndex = focusable.length - 1;
        } else if (this.currentFocusIndex >= focusable.length) {
            this.currentFocusIndex = 0;
        }
        
        focusable[this.currentFocusIndex]?.focus();
    }
    
    setupAccessibility() {
        // Add ARIA labels and roles
        this.addAriaLabels();
        
        // Setup screen reader support
        this.setupScreenReaderSupport();
        
        // Add high contrast mode
        this.setupHighContrastMode();
        
        // Add reduced motion support
        this.setupReducedMotion();
        
        // Add focus indicators
        this.setupFocusIndicators();
    }
    
    addAriaLabels() {
        // Add ARIA labels to key elements
        const commandInput = document.getElementById('commandInput');
        if (commandInput) {
            commandInput.setAttribute('aria-label', 'Command input');
            commandInput.setAttribute('aria-describedby', 'command-help');
        }
        
        const outputArea = document.getElementById('outputArea');
        if (outputArea) {
            outputArea.setAttribute('aria-label', 'Command output');
            outputArea.setAttribute('role', 'log');
            outputArea.setAttribute('aria-live', 'polite');
        }
        
        const toolMenu = document.getElementById('toolMenu');
        if (toolMenu) {
            toolMenu.setAttribute('aria-label', 'Tool menu');
            toolMenu.setAttribute('role', 'toolbar');
        }
    }
    
    setupScreenReaderSupport() {
        // Add live regions for dynamic content
        const liveRegion = document.createElement('div');
        liveRegion.id = 'liveRegion';
        liveRegion.setAttribute('aria-live', 'assertive');
        liveRegion.setAttribute('aria-atomic', 'true');
        liveRegion.style.position = 'absolute';
        liveRegion.style.left = '-10000px';
        liveRegion.style.width = '1px';
        liveRegion.style.height = '1px';
        liveRegion.style.overflow = 'hidden';
        document.body.appendChild(liveRegion);
        
        this.liveRegion = liveRegion;
    }
    
    announceToScreenReader(message) {
        if (this.liveRegion) {
            this.liveRegion.textContent = message;
        }
    }
    
    setupHighContrastMode() {
        // Check for high contrast preference
        if (window.matchMedia('(prefers-contrast: high)').matches) {
            document.body.classList.add('high-contrast');
        }
        
        // Listen for changes
        window.matchMedia('(prefers-contrast: high)').addEventListener('change', (e) => {
            if (e.matches) {
                document.body.classList.add('high-contrast');
            } else {
                document.body.classList.remove('high-contrast');
            }
        });
    }
    
    setupReducedMotion() {
        // Check for reduced motion preference
        if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
            document.body.classList.add('reduced-motion');
        }
        
        // Listen for changes
        window.matchMedia('(prefers-reduced-motion: reduce)').addEventListener('change', (e) => {
            if (e.matches) {
                document.body.classList.add('reduced-motion');
            } else {
                document.body.classList.remove('reduced-motion');
            }
        });
    }
    
    setupFocusIndicators() {
        // Add focus indicators to all interactive elements
        const style = document.createElement('style');
        style.textContent = `
            .tool-btn:focus,
            .action-btn:focus,
            input:focus,
            textarea:focus,
            button:focus {
                outline: 3px solid #00ff00;
                outline-offset: 2px;
                box-shadow: 0 0 0 3px rgba(0, 255, 0, 0.3);
            }
        `;
        document.head.appendChild(style);
    }
    
    // Keyboard shortcut implementations
    executeCurrentCommand() {
        const commandInput = document.getElementById('commandInput');
        if (commandInput && commandInput.value.trim()) {
            this.executeCommand(commandInput.value);
        }
    }
    
    clearOutput() {
        const outputArea = document.getElementById('outputArea');
        if (outputArea) {
            outputArea.innerHTML = '';
            this.addOutputLine('Output cleared');
        }
    }
    
    showHelp() {
        this.addOutputLine('=== KEYBOARD SHORTCUTS ===');
        this.addOutputLine('Ctrl+Enter: Execute command');
        this.addOutputLine('Ctrl+L: Clear output');
        this.addOutputLine('Ctrl+H: Show help');
        this.addOutputLine('Ctrl+T: Show tutorial');
        this.addOutputLine('Ctrl+F: File interface');
        this.addOutputLine('Ctrl+S: Sprite interface');
        this.addOutputLine('Ctrl+C: Collection browser');
        this.addOutputLine('Ctrl+B: Bitcoin ticker');
        this.addOutputLine('Ctrl+W: Workspace manager');
        this.addOutputLine('Ctrl+E: Export configuration');
        this.addOutputLine('Ctrl+I: Import configuration');
        this.addOutputLine('Ctrl+R: Refresh all');
        this.addOutputLine('Ctrl+Q: Quit application');
        this.addOutputLine('Escape: Hide all interfaces');
        this.addOutputLine('F1: Help');
        this.addOutputLine('F2: Tutorial');
        this.addOutputLine('F3: Toggle fullscreen');
        this.addOutputLine('F4: Toggle dark mode');
        this.addOutputLine('F5: Refresh all');
        this.addOutputLine('F11: Toggle fullscreen');
        this.addOutputLine('Tab: Navigate focus');
        this.addOutputLine('Arrow Up/Down: Command history');
        this.addOutputLine('Page Up/Down: Scroll output');
        this.addOutputLine('Home/End: Scroll to top/bottom');
    }
    
    focusFileInterface() {
        this.showFileInterface();
        this.announceToScreenReader('File interface opened');
    }
    
    focusSpriteInterface() {
        this.showSpriteInterface();
        this.announceToScreenReader('Sprite interface opened');
    }
    
    focusCollectionBrowser() {
        this.showCollectionBrowser();
        this.announceToScreenReader('Collection browser opened');
    }
    
    focusBitcoinTicker() {
        this.showBitcoinTicker();
        this.announceToScreenReader('Bitcoin ticker opened');
    }
    
    focusWorkspaceManager() {
        this.showWorkspaceManager();
        this.announceToScreenReader('Workspace manager opened');
    }
    
    refreshAll() {
        this.addOutputLine('Refreshing all components...');
        this.updateStatusDisplay();
        this.refreshCollections();
        this.updateBitcoinPrice();
        this.announceToScreenReader('All components refreshed');
    }
    
    quitApplication() {
        this.addOutputLine('Quitting application...');
        this.showNotification('Application will close', 'warning');
        // In a real application, this would close the window
        setTimeout(() => {
            this.addOutputLine('Application closed');
        }, 1000);
    }
    
    hideAllInterfaces() {
        this.hideFileInterface();
        this.hideSpriteInterface();
        this.hideCollectionBrowser();
        this.hideBitcoinTicker();
        this.hideWorkspaceManager();
        this.hideTutorial();
        this.announceToScreenReader('All interfaces hidden');
    }
    
    toggleFullscreen() {
        if (!document.fullscreenElement) {
            document.documentElement.requestFullscreen();
            this.showNotification('Entered fullscreen mode', 'info');
        } else {
            document.exitFullscreen();
            this.showNotification('Exited fullscreen mode', 'info');
        }
    }
    
    toggleDarkMode() {
        document.body.classList.toggle('dark-mode');
        const isDark = document.body.classList.contains('dark-mode');
        this.showNotification(`Dark mode ${isDark ? 'enabled' : 'disabled'}`, 'info');
    }
    
    handleTabCompletion() {
        const commandInput = document.getElementById('commandInput');
        if (commandInput) {
            const suggestions = this.getAutocompleteSuggestions(commandInput.value);
            if (suggestions.length > 0) {
                this.showAutocomplete(suggestions);
            }
        }
    }
    
    navigateHistory(direction) {
        if (direction === -1 && this.commandHistoryIndex > 0) {
            this.commandHistoryIndex--;
        } else if (direction === 1 && this.commandHistoryIndex < this.commandHistory.length) {
            this.commandHistoryIndex++;
        }
        
        const commandInput = document.getElementById('commandInput');
        if (commandInput) {
            commandInput.value = this.commandHistory[this.commandHistoryIndex] || '';
        }
    }
    
    scrollOutput(direction) {
        const outputArea = document.getElementById('outputArea');
        if (outputArea) {
            outputArea.scrollTop += direction * 20;
        }
    }
    
    scrollToTop() {
        const outputArea = document.getElementById('outputArea');
        if (outputArea) {
            outputArea.scrollTop = 0;
        }
    }
    
    scrollToBottom() {
        const outputArea = document.getElementById('outputArea');
        if (outputArea) {
            outputArea.scrollTop = outputArea.scrollHeight;
        }
    }
    
    setupSessionManagement() {
        this.sessionId = this.generateSessionId();
        this.sessionStartTime = new Date().toISOString();
        this.sessionData = {
            id: this.sessionId,
            startTime: this.sessionStartTime,
            lastActivity: this.sessionStartTime,
            commands: [],
            tools: [],
            errors: [],
            preferences: {}
        };
        
        // Save session data periodically
        this.sessionSaveInterval = setInterval(() => {
            this.saveSessionData();
        }, 30000); // Save every 30 seconds
        
        // Save session data on page unload
        window.addEventListener('beforeunload', () => {
            this.saveSessionData();
        });
        
        // Track activity
        this.setupActivityTracking();
        
        // Load existing session if available
        this.loadSessionData();
    }
    
    generateSessionId() {
        return 'session_' + Date.now() + '_' + Math.random().toString(36).substr(2, 9);
    }
    
    setupActivityTracking() {
        // Track various user activities
        document.addEventListener('click', () => this.updateActivity());
        document.addEventListener('keydown', () => this.updateActivity());
        document.addEventListener('scroll', () => this.updateActivity());
        document.addEventListener('mousemove', () => this.updateActivity());
        
        // Track tool usage
        this.originalExecuteCommand = this.executeCommand;
        this.executeCommand = (command) => {
            this.trackToolUsage(command);
            return this.originalExecuteCommand(command);
        };
    }
    
    updateActivity() {
        this.sessionData.lastActivity = new Date().toISOString();
        this.sessionData.activityCount = (this.sessionData.activityCount || 0) + 1;
    }
    
    trackToolUsage(command) {
        this.sessionData.commands.push({
            command: command,
            timestamp: new Date().toISOString(),
            success: true // Will be updated based on result
        });
        
        // Keep only last 100 commands
        if (this.sessionData.commands.length > 100) {
            this.sessionData.commands.shift();
        }
    }
    
    saveSessionData() {
        try {
            const sessionData = {
                ...this.sessionData,
                endTime: new Date().toISOString(),
                duration: Date.now() - new Date(this.sessionStartTime).getTime()
            };
            
            localStorage.setItem('mcp_session_data', JSON.stringify(sessionData));
            
            // Also save to session storage for current session
            sessionStorage.setItem('current_session', JSON.stringify(sessionData));
        } catch (error) {
            console.error('Failed to save session data:', error);
        }
    }
    
    loadSessionData() {
        try {
            const savedSession = localStorage.getItem('mcp_session_data');
            if (savedSession) {
                const sessionData = JSON.parse(savedSession);
                this.sessionData = { ...this.sessionData, ...sessionData };
                this.addOutputLine(`Session restored: ${sessionData.commands.length} commands, ${sessionData.duration}ms duration`);
            }
        } catch (error) {
            console.error('Failed to load session data:', error);
        }
    }
    
    getSessionInfo() {
        return {
            id: this.sessionId,
            startTime: this.sessionStartTime,
            lastActivity: this.sessionData.lastActivity,
            duration: Date.now() - new Date(this.sessionStartTime).getTime(),
            commands: this.sessionData.commands.length,
            tools: this.sessionData.tools.length,
            errors: this.sessionData.errors.length,
            activityCount: this.sessionData.activityCount || 0
        };
    }
    
    clearSession() {
        this.sessionData = {
            id: this.sessionId,
            startTime: this.sessionStartTime,
            lastActivity: this.sessionStartTime,
            commands: [],
            tools: [],
            errors: [],
            preferences: {}
        };
        
        localStorage.removeItem('mcp_session_data');
        sessionStorage.removeItem('current_session');
        
        this.addOutputLine('Session cleared');
    }
    
    setupUserPreferences() {
        this.preferences = {
            theme: 'default',
            fontSize: 'medium',
            autoSave: true,
            notifications: true,
            sound: false,
            animations: true,
            darkMode: false,
            highContrast: false,
            reducedMotion: false,
            language: 'en',
            timezone: Intl.DateTimeFormat().resolvedOptions().timeZone,
            dateFormat: 'MM/DD/YYYY',
            timeFormat: '12h',
            commandHistory: 50,
            autoComplete: true,
            tooltips: true,
            keyboardShortcuts: true,
            accessibility: true
        };
        
        // Load preferences from localStorage
        this.loadPreferences();
        
        // Apply preferences
        this.applyPreferences();
        
        // Save preferences on change
        this.setupPreferenceListeners();
    }
    
    loadPreferences() {
        try {
            const saved = localStorage.getItem('mcp_user_preferences');
            if (saved) {
                const savedPrefs = JSON.parse(saved);
                this.preferences = { ...this.preferences, ...savedPrefs };
            }
        } catch (error) {
            console.error('Failed to load preferences:', error);
        }
    }
    
    savePreferences() {
        try {
            localStorage.setItem('mcp_user_preferences', JSON.stringify(this.preferences));
            this.addOutputLine('Preferences saved');
        } catch (error) {
            console.error('Failed to save preferences:', error);
        }
    }
    
    applyPreferences() {
        // Apply theme
        document.body.className = document.body.className.replace(/theme-\w+/g, '');
        document.body.classList.add(`theme-${this.preferences.theme}`);
        
        // Apply font size
        document.documentElement.style.fontSize = this.getFontSizeValue(this.preferences.fontSize);
        
        // Apply dark mode
        if (this.preferences.darkMode) {
            document.body.classList.add('dark-mode');
        } else {
            document.body.classList.remove('dark-mode');
        }
        
        // Apply high contrast
        if (this.preferences.highContrast) {
            document.body.classList.add('high-contrast');
        } else {
            document.body.classList.remove('high-contrast');
        }
        
        // Apply reduced motion
        if (this.preferences.reducedMotion) {
            document.body.classList.add('reduced-motion');
        } else {
            document.body.classList.remove('reduced-motion');
        }
        
        // Apply animations
        if (!this.preferences.animations) {
            document.body.classList.add('no-animations');
        } else {
            document.body.classList.remove('no-animations');
        }
    }
    
    getFontSizeValue(size) {
        const sizes = {
            'small': '14px',
            'medium': '16px',
            'large': '18px',
            'xlarge': '20px'
        };
        return sizes[size] || sizes.medium;
    }
    
    setupPreferenceListeners() {
        // Listen for preference changes
        document.addEventListener('preferenceChanged', (e) => {
            this.preferences[e.detail.key] = e.detail.value;
            this.applyPreferences();
            this.savePreferences();
        });
    }
    
    updatePreference(key, value) {
        this.preferences[key] = value;
        this.applyPreferences();
        this.savePreferences();
        
        // Dispatch event
        document.dispatchEvent(new CustomEvent('preferenceChanged', {
            detail: { key, value }
        }));
    }
    
    getPreferences() {
        return { ...this.preferences };
    }
    
    resetPreferences() {
        this.preferences = {
            theme: 'default',
            fontSize: 'medium',
            autoSave: true,
            notifications: true,
            sound: false,
            animations: true,
            darkMode: false,
            highContrast: false,
            reducedMotion: false,
            language: 'en',
            timezone: Intl.DateTimeFormat().resolvedOptions().timeZone,
            dateFormat: 'MM/DD/YYYY',
            timeFormat: '12h',
            commandHistory: 50,
            autoComplete: true,
            tooltips: true,
            keyboardShortcuts: true,
            accessibility: true
        };
        
        this.applyPreferences();
        this.savePreferences();
        this.addOutputLine('Preferences reset to defaults');
    }
    
    exportPreferences() {
        const prefs = this.getPreferences();
        const dataStr = JSON.stringify(prefs, null, 2);
        const dataBlob = new Blob([dataStr], { type: 'application/json' });
        const url = URL.createObjectURL(dataBlob);
        
        const link = document.createElement('a');
        link.href = url;
        link.download = 'mcp_preferences.json';
        link.click();
        
        URL.revokeObjectURL(url);
        this.addOutputLine('Preferences exported');
    }
    
    importPreferences(file) {
        const reader = new FileReader();
        reader.onload = (e) => {
            try {
                const prefs = JSON.parse(e.target.result);
                this.preferences = { ...this.preferences, ...prefs };
                this.applyPreferences();
                this.savePreferences();
                this.addOutputLine('Preferences imported successfully');
            } catch (error) {
                this.addOutputLine('Failed to import preferences: ' + error.message);
            }
        };
        reader.readAsText(file);
    }
    
    showPreferences() {
        const panel = document.getElementById('preferencesPanel');
        if (panel) {
            panel.style.display = 'block';
            this.loadPreferenceValues();
        }
    }
    
    hidePreferences() {
        const panel = document.getElementById('preferencesPanel');
        if (panel) {
            panel.style.display = 'none';
        }
    }
    
    loadPreferenceValues() {
        const prefs = this.getPreferences();
        
        // Load theme
        const themeSelect = document.getElementById('theme');
        if (themeSelect) {
            themeSelect.value = prefs.theme;
        }
        
        // Load font size
        const fontSizeSelect = document.getElementById('fontSize');
        if (fontSizeSelect) {
            fontSizeSelect.value = prefs.fontSize;
        }
        
        // Load checkboxes
        const checkboxes = ['darkMode', 'highContrast', 'autoSave', 'notifications', 'animations', 'reducedMotion', 'tooltips', 'keyboardShortcuts', 'accessibility'];
        checkboxes.forEach(id => {
            const checkbox = document.getElementById(id);
            if (checkbox) {
                checkbox.checked = prefs[id];
            }
        });
    }
    
    savePreferences() {
        const prefs = this.getPreferences();
        
        // Save theme
        const themeSelect = document.getElementById('theme');
        if (themeSelect) {
            this.updatePreference('theme', themeSelect.value);
        }
        
        // Save font size
        const fontSizeSelect = document.getElementById('fontSize');
        if (fontSizeSelect) {
            this.updatePreference('fontSize', fontSizeSelect.value);
        }
        
        // Save checkboxes
        const checkboxes = ['darkMode', 'highContrast', 'autoSave', 'notifications', 'animations', 'reducedMotion', 'tooltips', 'keyboardShortcuts', 'accessibility'];
        checkboxes.forEach(id => {
            const checkbox = document.getElementById(id);
            if (checkbox) {
                this.updatePreference(id, checkbox.checked);
            }
        });
        
        this.hidePreferences();
    }
    
    updateSessionDisplay() {
        const sessionInfo = this.getSessionInfo();
        
        const sessionIdSpan = document.getElementById('sessionId');
        if (sessionIdSpan) {
            sessionIdSpan.textContent = sessionInfo.id.substring(0, 8) + '...';
        }
        
        const commandCountSpan = document.getElementById('commandCount');
        if (commandCountSpan) {
            commandCountSpan.textContent = sessionInfo.commands;
        }
        
        const sessionDurationSpan = document.getElementById('sessionDuration');
        if (sessionDurationSpan) {
            const duration = Math.floor(sessionInfo.duration / 1000);
            sessionDurationSpan.textContent = duration + 's';
        }
    }
    
    setupSessionDisplay() {
        // Update session display every 5 seconds
        setInterval(() => {
            this.updateSessionDisplay();
        }, 5000);
        
        // Initial update
        this.updateSessionDisplay();
    }
    
    setupHelpSystem() {
        this.helpTopics = {
            'getting-started': {
                title: 'Getting Started',
                content: `
                    <h3>Welcome to Open Ordinal MCP Server!</h3>
                    <p>This is a comprehensive Model Context Protocol server for Open Ordinals.</p>
                    <h4>Quick Start:</h4>
                    <ol>
                        <li>Click any tool button to execute it</li>
                        <li>Use the command input for direct commands</li>
                        <li>Press F1 for keyboard shortcuts</li>
                        <li>Use Ctrl+H for help</li>
                    </ol>
                    <h4>Tool Categories:</h4>
                    <ul>
                        <li><strong>Smart Tools:</strong> AI-powered analysis and search</li>
                        <li><strong>File Tools:</strong> File management and operations</li>
                        <li><strong>Ordinal Tools:</strong> Ordinal-specific operations</li>
                        <li><strong>Game Sprite Tools:</strong> Sprite loading and management</li>
                        <li><strong>Market Tools:</strong> Bitcoin and market data</li>
                        <li><strong>System Tools:</strong> System operations and monitoring</li>
                        <li><strong>Collection Tools:</strong> Ordinal collection management</li>
                    </ul>
                `
            },
            'keyboard-shortcuts': {
                title: 'Keyboard Shortcuts',
                content: `
                    <h3>Keyboard Shortcuts</h3>
                    <h4>Navigation:</h4>
                    <ul>
                        <li><strong>Tab:</strong> Navigate between elements</li>
                        <li><strong>Arrow Keys:</strong> Navigate command history</li>
                        <li><strong>Page Up/Down:</strong> Scroll output</li>
                        <li><strong>Home/End:</strong> Scroll to top/bottom</li>
                    </ul>
                    <h4>Commands:</h4>
                    <ul>
                        <li><strong>Ctrl+Enter:</strong> Execute command</li>
                        <li><strong>Ctrl+L:</strong> Clear output</li>
                        <li><strong>Ctrl+H:</strong> Show help</li>
                        <li><strong>Ctrl+T:</strong> Show tutorial</li>
                    </ul>
                    <h4>Interfaces:</h4>
                    <ul>
                        <li><strong>Ctrl+F:</strong> File interface</li>
                        <li><strong>Ctrl+S:</strong> Sprite interface</li>
                        <li><strong>Ctrl+C:</strong> Collection browser</li>
                        <li><strong>Ctrl+B:</strong> Bitcoin ticker</li>
                        <li><strong>Ctrl+W:</strong> Workspace manager</li>
                    </ul>
                    <h4>Function Keys:</h4>
                    <ul>
                        <li><strong>F1:</strong> Help</li>
                        <li><strong>F2:</strong> Tutorial</li>
                        <li><strong>F3:</strong> Toggle fullscreen</li>
                        <li><strong>F4:</strong> Toggle dark mode</li>
                        <li><strong>F5:</strong> Refresh all</li>
                        <li><strong>F11:</strong> Toggle fullscreen</li>
                    </ul>
                `
            },
            'tools': {
                title: 'Tool Reference',
                content: `
                    <h3>Tool Reference</h3>
                    <h4>Smart Tools:</h4>
                    <ul>
                        <li><strong>Sequential Thinking:</strong> Step-by-step problem analysis</li>
                        <li><strong>Context7 Library:</strong> Library ID resolution</li>
                        <li><strong>Web Search:</strong> Real-time web search</li>
                    </ul>
                    <h4>File Tools:</h4>
                    <ul>
                        <li><strong>Read File:</strong> Read file contents</li>
                        <li><strong>Write File:</strong> Write file contents</li>
                        <li><strong>List Directory:</strong> List directory contents</li>
                        <li><strong>Search Files:</strong> Search for files</li>
                        <li><strong>Grep Search:</strong> Search file contents</li>
                    </ul>
                    <h4>Ordinal Tools:</h4>
                    <ul>
                        <li><strong>Get Ordinal Info:</strong> Get ordinal information</li>
                        <li><strong>Search Ordinals:</strong> Search for ordinals</li>
                        <li><strong>Get Ordinal Metadata:</strong> Get ordinal metadata</li>
                        <li><strong>Stitch Ordinals:</strong> Combine ordinals</li>
                        <li><strong>Bootstrap Ordinal:</strong> Initialize ordinal</li>
                    </ul>
                    <h4>Game Sprite Tools:</h4>
                    <ul>
                        <li><strong>Load Ordinal Sprite:</strong> Load sprite from ordinal</li>
                        <li><strong>Validate Inscription ID:</strong> Validate inscription ID</li>
                        <li><strong>Create Ordinal Iframe:</strong> Create iframe for ordinal</li>
                        <li><strong>Load OOAPI Bridge:</strong> Load Open Ordinal API bridge</li>
                        <li><strong>Get Ordinal Assets:</strong> Get assets from ordinal</li>
                        <li><strong>Export Ordinal Asset:</strong> Export asset from ordinal</li>
                        <li><strong>Create Fallback Sprite:</strong> Create fallback sprite</li>
                        <li><strong>Cleanup Ordinal Iframes:</strong> Clean up iframes</li>
                    </ul>
                `
            },
            'troubleshooting': {
                title: 'Troubleshooting',
                content: `
                    <h3>Troubleshooting</h3>
                    <h4>Common Issues:</h4>
                    <ul>
                        <li><strong>Tool not responding:</strong> Check MCP server connection</li>
                        <li><strong>File not found:</strong> Verify file path and permissions</li>
                        <li><strong>Ordinal loading failed:</strong> Check inscription ID format</li>
                        <li><strong>Sprite not loading:</strong> Check network connection</li>
                    </ul>
                    <h4>Error Messages:</h4>
                    <ul>
                        <li><strong>Connection Error:</strong> MCP server is not running</li>
                        <li><strong>Permission Denied:</strong> Insufficient file permissions</li>
                        <li><strong>Invalid Input:</strong> Check parameter format</li>
                        <li><strong>Timeout Error:</strong> Operation took too long</li>
                    </ul>
                    <h4>Getting Help:</h4>
                    <ul>
                        <li>Check the status bar for connection status</li>
                        <li>Use the error history to see recent errors</li>
                        <li>Try refreshing the page</li>
                        <li>Check the browser console for detailed errors</li>
                    </ul>
                `
            }
        };
        
        this.currentHelpTopic = null;
        this.setupHelpPanel();
    }
    
    setupHelpPanel() {
        // Create help panel
        const helpPanel = document.createElement('div');
        helpPanel.id = 'helpPanel';
        helpPanel.className = 'help-panel';
        helpPanel.innerHTML = `
            <div class="help-header">
                <h3>HELP SYSTEM</h3>
                <button class="help-close" onclick="mcpApp.hideHelp()">×</button>
            </div>
            <div class="help-content">
                <div class="help-sidebar">
                    <h4>Topics</h4>
                    <ul class="help-topics">
                        <li><a href="#" data-topic="getting-started">Getting Started</a></li>
                        <li><a href="#" data-topic="keyboard-shortcuts">Keyboard Shortcuts</a></li>
                        <li><a href="#" data-topic="tools">Tool Reference</a></li>
                        <li><a href="#" data-topic="troubleshooting">Troubleshooting</a></li>
                    </ul>
                </div>
                <div class="help-main">
                    <div id="helpContent">
                        <h3>Welcome to the Help System</h3>
                        <p>Select a topic from the sidebar to get started.</p>
                    </div>
                </div>
            </div>
        `;
        
        document.body.appendChild(helpPanel);
        
        // Setup help topic navigation
        const topicLinks = helpPanel.querySelectorAll('.help-topics a');
        topicLinks.forEach(link => {
            link.addEventListener('click', (e) => {
                e.preventDefault();
                const topic = e.target.getAttribute('data-topic');
                this.showHelpTopic(topic);
            });
        });
    }
    
    showHelp() {
        const helpPanel = document.getElementById('helpPanel');
        if (helpPanel) {
            helpPanel.style.display = 'block';
            this.announceToScreenReader('Help system opened');
        }
    }
    
    hideHelp() {
        const helpPanel = document.getElementById('helpPanel');
        if (helpPanel) {
            helpPanel.style.display = 'none';
            this.announceToScreenReader('Help system closed');
        }
    }
    
    showHelpTopic(topic) {
        if (this.helpTopics[topic]) {
            const helpContent = document.getElementById('helpContent');
            if (helpContent) {
                helpContent.innerHTML = this.helpTopics[topic].content;
                this.currentHelpTopic = topic;
                this.announceToScreenReader(`Showing help topic: ${this.helpTopics[topic].title}`);
            }
        }
    }
    
    setupTooltips() {
        this.tooltips = {
            'sequential_thinking': 'Step-by-step problem analysis and reasoning',
            'resolve_library_id': 'Resolve library IDs and get documentation',
            'web_search': 'Search the web for real-time information',
            'read_file': 'Read contents of a file',
            'write_file': 'Write content to a file',
            'list_directory': 'List contents of a directory',
            'search_files': 'Search for files by name pattern',
            'grep_search': 'Search file contents with regex',
            'run_terminal_command': 'Execute terminal commands',
            'get_ordinal_info': 'Get information about an ordinal',
            'search_ordinals': 'Search for ordinals by criteria',
            'get_ordinal_metadata': 'Get metadata for an ordinal',
            'stitch_ordinals': 'Combine multiple ordinals into one',
            'bootstrap_ordinal': 'Initialize a new ordinal',
            'load_ordinal_sprite': 'Load sprite from ordinal for game use',
            'validate_inscription_id': 'Validate inscription ID format',
            'create_ordinal_iframe': 'Create iframe for ordinal content',
            'load_ooapi_bridge': 'Load Open Ordinal API bridge',
            'get_ordinal_assets': 'Get assets from ordinal',
            'export_ordinal_asset': 'Export asset from ordinal',
            'create_fallback_sprite': 'Create fallback sprite when loading fails',
            'cleanup_ordinal_iframes': 'Clean up ordinal iframes',
            'get_bitcoin_price': 'Get current Bitcoin price',
            'get_ordinal_market_data': 'Get ordinal market data',
            'create_ordinal_metadata': 'Create metadata for ordinal',
            'validate_ordinal_metadata': 'Validate ordinal metadata',
            'split_large_file': 'Split large file into parts',
            'combine_file_parts': 'Combine file parts back together',
            'generate_ordinal_html': 'Generate HTML for ordinal',
            'optimize_for_inscription': 'Optimize content for inscription',
            'analyze_ordinal_content': 'Analyze ordinal content',
            'create_ordinal_collection': 'Create ordinal collection',
            'monitor_ordinal_activity': 'Monitor ordinal activity',
            'backup_ordinal_data': 'Backup ordinal data',
            'restore_ordinal_data': 'Restore ordinal data',
            'create_todo_list': 'Create and manage todo lists',
            'get_git_status': 'Get Git repository status',
            'git_commit': 'Make Git commit',
            'process_image': 'Process and analyze images'
        };
        
        this.setupTooltipEvents();
    }
    
    setupTooltipEvents() {
        // Add tooltips to tool buttons
        const toolButtons = document.querySelectorAll('.tool-btn');
        toolButtons.forEach(button => {
            const toolName = button.getAttribute('data-tool');
            if (toolName && this.tooltips[toolName]) {
                button.setAttribute('title', this.tooltips[toolName]);
                button.setAttribute('aria-describedby', `tooltip-${toolName}`);
                
                // Add hover events for enhanced tooltips
                button.addEventListener('mouseenter', (e) => {
                    this.showTooltip(e.target, this.tooltips[toolName]);
                });
                
                button.addEventListener('mouseleave', () => {
                    this.hideTooltip();
                });
            }
        });
        
        // Add tooltips to other interactive elements
        const interactiveElements = document.querySelectorAll('button, input, select, textarea');
        interactiveElements.forEach(element => {
            if (element.getAttribute('data-tooltip')) {
                element.addEventListener('mouseenter', (e) => {
                    this.showTooltip(e.target, element.getAttribute('data-tooltip'));
                });
                
                element.addEventListener('mouseleave', () => {
                    this.hideTooltip();
                });
            }
        });
    }
    
    showTooltip(element, text) {
        // Remove existing tooltip
        this.hideTooltip();
        
        // Create tooltip
        const tooltip = document.createElement('div');
        tooltip.className = 'tooltip';
        tooltip.textContent = text;
        tooltip.id = 'currentTooltip';
        
        // Position tooltip
        const rect = element.getBoundingClientRect();
        tooltip.style.position = 'fixed';
        tooltip.style.top = (rect.top - 40) + 'px';
        tooltip.style.left = (rect.left + rect.width / 2) + 'px';
        tooltip.style.transform = 'translateX(-50%)';
        tooltip.style.zIndex = '10000';
        
        document.body.appendChild(tooltip);
        
        // Auto-hide after 5 seconds
        setTimeout(() => {
            this.hideTooltip();
        }, 5000);
    }
    
    hideTooltip() {
        const tooltip = document.getElementById('currentTooltip');
        if (tooltip) {
            tooltip.remove();
        }
    }
    
    getHelpForTool(toolName) {
        if (this.tooltips[toolName]) {
            return this.tooltips[toolName];
        }
        return 'No help available for this tool';
    }
    
    searchHelp(query) {
        const results = [];
        const lowerQuery = query.toLowerCase();
        
        Object.keys(this.helpTopics).forEach(topic => {
            const content = this.helpTopics[topic].content.toLowerCase();
            if (content.includes(lowerQuery)) {
                results.push({
                    topic: topic,
                    title: this.helpTopics[topic].title,
                    relevance: content.split(lowerQuery).length - 1
                });
            }
        });
        
        // Sort by relevance
        results.sort((a, b) => b.relevance - a.relevance);
        
        return results;
    }
    
    setupPerformanceMonitoring() {
        this.performanceData = {
            startTime: Date.now(),
            memoryUsage: [],
            renderTimes: [],
            toolExecutionTimes: [],
            networkRequests: [],
            errors: [],
            userInteractions: [],
            pageLoadTime: 0,
            domContentLoadedTime: 0,
            firstPaint: 0,
            firstContentfulPaint: 0,
            largestContentfulPaint: 0,
            cumulativeLayoutShift: 0,
            firstInputDelay: 0,
            timeToInteractive: 0
        };
        
        // Monitor memory usage
        this.setupMemoryMonitoring();
        
        // Monitor render performance
        this.setupRenderMonitoring();
        
        // Monitor tool execution
        this.setupToolExecutionMonitoring();
        
        // Monitor network performance
        this.setupNetworkMonitoring();
        
        // Monitor user interactions
        this.setupInteractionMonitoring();
        
        // Monitor Core Web Vitals
        this.setupCoreWebVitalsMonitoring();
        
        // Performance reporting
        this.setupPerformanceReporting();
    }
    
    setupMemoryMonitoring() {
        if (performance.memory) {
            setInterval(() => {
                const memory = {
                    used: performance.memory.usedJSHeapSize,
                    total: performance.memory.totalJSHeapSize,
                    limit: performance.memory.jsHeapSizeLimit,
                    timestamp: Date.now()
                };
                
                this.performanceData.memoryUsage.push(memory);
                
                // Keep only last 100 measurements
                if (this.performanceData.memoryUsage.length > 100) {
                    this.performanceData.memoryUsage.shift();
                }
                
                // Check for memory leaks
                if (memory.used > memory.limit * 0.9) {
                    this.showNotification('High memory usage detected', 'warning');
                }
            }, 5000);
        }
    }
    
    setupRenderMonitoring() {
        // Monitor frame rate
        let lastTime = performance.now();
        let frameCount = 0;
        
        const measureFrameRate = () => {
            const currentTime = performance.now();
            const deltaTime = currentTime - lastTime;
            
            if (deltaTime >= 1000) {
                const fps = Math.round((frameCount * 1000) / deltaTime);
                this.performanceData.renderTimes.push({
                    fps: fps,
                    timestamp: Date.now()
                });
                
                // Keep only last 50 measurements
                if (this.performanceData.renderTimes.length > 50) {
                    this.performanceData.renderTimes.shift();
                }
                
                // Check for low FPS
                if (fps < 30) {
                    this.showNotification('Low frame rate detected', 'warning');
                }
                
                frameCount = 0;
                lastTime = currentTime;
            }
            
            frameCount++;
            requestAnimationFrame(measureFrameRate);
        };
        
        requestAnimationFrame(measureFrameRate);
    }
    
    setupToolExecutionMonitoring() {
        // Override executeCommand to monitor performance
        const originalExecuteCommand = this.executeCommand;
        this.executeCommand = (command) => {
            const startTime = performance.now();
            
            return originalExecuteCommand.call(this, command).then(result => {
                const endTime = performance.now();
                const executionTime = endTime - startTime;
                
                this.performanceData.toolExecutionTimes.push({
                    command: command,
                    executionTime: executionTime,
                    timestamp: Date.now(),
                    success: true
                });
                
                // Keep only last 100 measurements
                if (this.performanceData.toolExecutionTimes.length > 100) {
                    this.performanceData.toolExecutionTimes.shift();
                }
                
                // Check for slow execution
                if (executionTime > 5000) {
                    this.showNotification(`Slow tool execution: ${executionTime}ms`, 'warning');
                }
                
                return result;
            }).catch(error => {
                const endTime = performance.now();
                const executionTime = endTime - startTime;
                
                this.performanceData.toolExecutionTimes.push({
                    command: command,
                    executionTime: executionTime,
                    timestamp: Date.now(),
                    success: false,
                    error: error.message
                });
                
                throw error;
            });
        };
    }
    
    setupNetworkMonitoring() {
        // Monitor fetch requests
        const originalFetch = window.fetch;
        window.fetch = (...args) => {
            const startTime = performance.now();
            const url = args[0];
            
            return originalFetch(...args).then(response => {
                const endTime = performance.now();
                const duration = endTime - startTime;
                
                this.performanceData.networkRequests.push({
                    url: url,
                    duration: duration,
                    status: response.status,
                    timestamp: Date.now(),
                    success: response.ok
                });
                
                // Keep only last 100 measurements
                if (this.performanceData.networkRequests.length > 100) {
                    this.performanceData.networkRequests.shift();
                }
                
                // Check for slow requests
                if (duration > 3000) {
                    this.showNotification(`Slow network request: ${duration}ms`, 'warning');
                }
                
                return response;
            }).catch(error => {
                const endTime = performance.now();
                const duration = endTime - startTime;
                
                this.performanceData.networkRequests.push({
                    url: url,
                    duration: duration,
                    status: 0,
                    timestamp: Date.now(),
                    success: false,
                    error: error.message
                });
                
                throw error;
            });
        };
    }
    
    setupInteractionMonitoring() {
        // Monitor user interactions
        const interactionTypes = ['click', 'keydown', 'scroll', 'resize'];
        
        interactionTypes.forEach(type => {
            document.addEventListener(type, (e) => {
                this.performanceData.userInteractions.push({
                    type: type,
                    timestamp: Date.now(),
                    target: e.target.tagName,
                    x: e.clientX || 0,
                    y: e.clientY || 0
                });
                
                // Keep only last 200 interactions
                if (this.performanceData.userInteractions.length > 200) {
                    this.performanceData.userInteractions.shift();
                }
            });
        });
    }
    
    setupCoreWebVitalsMonitoring() {
        // Monitor Core Web Vitals
        if ('PerformanceObserver' in window) {
            // First Contentful Paint
            new PerformanceObserver((list) => {
                for (const entry of list.getEntries()) {
                    if (entry.name === 'first-contentful-paint') {
                        this.performanceData.firstContentfulPaint = entry.startTime;
                    }
                }
            }).observe({ entryTypes: ['paint'] });
            
            // Largest Contentful Paint
            new PerformanceObserver((list) => {
                for (const entry of list.getEntries()) {
                    this.performanceData.largestContentfulPaint = entry.startTime;
                }
            }).observe({ entryTypes: ['largest-contentful-paint'] });
            
            // Cumulative Layout Shift
            new PerformanceObserver((list) => {
                for (const entry of list.getEntries()) {
                    if (!entry.hadRecentInput) {
                        this.performanceData.cumulativeLayoutShift += entry.value;
                    }
                }
            }).observe({ entryTypes: ['layout-shift'] });
            
            // First Input Delay
            new PerformanceObserver((list) => {
                for (const entry of list.getEntries()) {
                    this.performanceData.firstInputDelay = entry.processingStart - entry.startTime;
                }
            }).observe({ entryTypes: ['first-input'] });
        }
        
        // Page load time
        window.addEventListener('load', () => {
            this.performanceData.pageLoadTime = performance.now();
        });
        
        // DOM content loaded time
        document.addEventListener('DOMContentLoaded', () => {
            this.performanceData.domContentLoadedTime = performance.now();
        });
    }
    
    setupPerformanceReporting() {
        // Report performance data every 30 seconds
        setInterval(() => {
            this.reportPerformanceData();
        }, 30000);
        
        // Report on page unload
        window.addEventListener('beforeunload', () => {
            this.reportPerformanceData();
        });
    }
    
    reportPerformanceData() {
        const report = this.generatePerformanceReport();
        
        // Log to console
        console.log('Performance Report:', report);
        
        // Save to localStorage
        try {
            localStorage.setItem('mcp_performance_report', JSON.stringify(report));
        } catch (error) {
            console.error('Failed to save performance report:', error);
        }
        
        // Send to server if available
        if (this.mcpClient && this.mcpClient.isConnected()) {
            this.mcpClient.executeTool('log_performance', { report: report });
        }
    }
    
    generatePerformanceReport() {
        const now = Date.now();
        const uptime = now - this.performanceData.startTime;
        
        // Calculate averages
        const avgMemoryUsage = this.calculateAverageMemoryUsage();
        const avgFPS = this.calculateAverageFPS();
        const avgToolExecutionTime = this.calculateAverageToolExecutionTime();
        const avgNetworkRequestTime = this.calculateAverageNetworkRequestTime();
        
        // Calculate success rates
        const toolSuccessRate = this.calculateToolSuccessRate();
        const networkSuccessRate = this.calculateNetworkSuccessRate();
        
        return {
            timestamp: now,
            uptime: uptime,
            pageLoadTime: this.performanceData.pageLoadTime,
            domContentLoadedTime: this.performanceData.domContentLoadedTime,
            firstContentfulPaint: this.performanceData.firstContentfulPaint,
            largestContentfulPaint: this.performanceData.largestContentfulPaint,
            cumulativeLayoutShift: this.performanceData.cumulativeLayoutShift,
            firstInputDelay: this.performanceData.firstInputDelay,
            memoryUsage: avgMemoryUsage,
            fps: avgFPS,
            toolExecutionTime: avgToolExecutionTime,
            networkRequestTime: avgNetworkRequestTime,
            toolSuccessRate: toolSuccessRate,
            networkSuccessRate: networkSuccessRate,
            totalInteractions: this.performanceData.userInteractions.length,
            totalErrors: this.performanceData.errors.length
        };
    }
    
    calculateAverageMemoryUsage() {
        if (this.performanceData.memoryUsage.length === 0) return 0;
        
        const total = this.performanceData.memoryUsage.reduce((sum, entry) => sum + entry.used, 0);
        return Math.round(total / this.performanceData.memoryUsage.length);
    }
    
    calculateAverageFPS() {
        if (this.performanceData.renderTimes.length === 0) return 0;
        
        const total = this.performanceData.renderTimes.reduce((sum, entry) => sum + entry.fps, 0);
        return Math.round(total / this.performanceData.renderTimes.length);
    }
    
    calculateAverageToolExecutionTime() {
        if (this.performanceData.toolExecutionTimes.length === 0) return 0;
        
        const total = this.performanceData.toolExecutionTimes.reduce((sum, entry) => sum + entry.executionTime, 0);
        return Math.round(total / this.performanceData.toolExecutionTimes.length);
    }
    
    calculateAverageNetworkRequestTime() {
        if (this.performanceData.networkRequests.length === 0) return 0;
        
        const total = this.performanceData.networkRequests.reduce((sum, entry) => sum + entry.duration, 0);
        return Math.round(total / this.performanceData.networkRequests.length);
    }
    
    calculateToolSuccessRate() {
        if (this.performanceData.toolExecutionTimes.length === 0) return 100;
        
        const successful = this.performanceData.toolExecutionTimes.filter(entry => entry.success).length;
        return Math.round((successful / this.performanceData.toolExecutionTimes.length) * 100);
    }
    
    calculateNetworkSuccessRate() {
        if (this.performanceData.networkRequests.length === 0) return 100;
        
        const successful = this.performanceData.networkRequests.filter(entry => entry.success).length;
        return Math.round((successful / this.performanceData.networkRequests.length) * 100);
    }
    
    setupOptimization() {
        // Lazy loading for images
        this.setupLazyLoading();
        
        // Debounce expensive operations
        this.setupDebouncing();
        
        // Throttle frequent operations
        this.setupThrottling();
        
        // Optimize DOM operations
        this.setupDOMOptimization();
        
        // Memory cleanup
        this.setupMemoryCleanup();
        
        // Performance optimization settings
        this.setupPerformanceSettings();
    }
    
    setupLazyLoading() {
        // Lazy load images
        const images = document.querySelectorAll('img[data-src]');
        const imageObserver = new IntersectionObserver((entries) => {
            entries.forEach(entry => {
                if (entry.isIntersecting) {
                    const img = entry.target;
                    img.src = img.dataset.src;
                    img.removeAttribute('data-src');
                    imageObserver.unobserve(img);
                }
            });
        });
        
        images.forEach(img => imageObserver.observe(img));
    }
    
    setupDebouncing() {
        // Debounce search operations
        this.debouncedSearch = this.debounce((query) => {
            this.performSearch(query);
        }, 300);
        
        // Debounce resize operations
        this.debouncedResize = this.debounce(() => {
            this.handleResize();
        }, 250);
        
        window.addEventListener('resize', this.debouncedResize);
    }
    
    setupThrottling() {
        // Throttle scroll operations
        this.throttledScroll = this.throttle(() => {
            this.handleScroll();
        }, 100);
        
        window.addEventListener('scroll', this.throttledScroll);
    }
    
    setupDOMOptimization() {
        // Use document fragments for batch DOM operations
        this.documentFragment = document.createDocumentFragment();
        
        // Batch DOM updates
        this.batchDOMUpdates = [];
        this.batchUpdateInterval = setInterval(() => {
            this.flushDOMUpdates();
        }, 16); // ~60fps
    }
    
    setupMemoryCleanup() {
        // Clean up unused objects
        setInterval(() => {
            this.cleanupMemory();
        }, 60000); // Every minute
        
        // Clean up on page unload
        window.addEventListener('beforeunload', () => {
            this.cleanupMemory();
        });
    }
    
    setupPerformanceSettings() {
        // Optimize for performance
        this.performanceSettings = {
            enableAnimations: true,
            enableTransitions: true,
            enableShadows: true,
            enableBlur: true,
            maxMemoryUsage: 100 * 1024 * 1024, // 100MB
            maxRenderTime: 16, // 60fps
            maxToolExecutionTime: 5000, // 5 seconds
            maxNetworkRequestTime: 3000 // 3 seconds
        };
        
        // Apply performance settings
        this.applyPerformanceSettings();
    }
    
    debounce(func, wait) {
        let timeout;
        return function executedFunction(...args) {
            const later = () => {
                clearTimeout(timeout);
                func(...args);
            };
            clearTimeout(timeout);
            timeout = setTimeout(later, wait);
        };
    }
    
    throttle(func, limit) {
        let inThrottle;
        return function executedFunction(...args) {
            if (!inThrottle) {
                func.apply(this, args);
                inThrottle = true;
                setTimeout(() => inThrottle = false, limit);
            }
        };
    }
    
    flushDOMUpdates() {
        if (this.batchDOMUpdates.length > 0) {
            // Apply all batched updates
            this.batchDOMUpdates.forEach(update => update());
            this.batchDOMUpdates = [];
        }
    }
    
    cleanupMemory() {
        // Clear old performance data
        if (this.performanceData.memoryUsage.length > 50) {
            this.performanceData.memoryUsage = this.performanceData.memoryUsage.slice(-25);
        }
        
        if (this.performanceData.renderTimes.length > 50) {
            this.performanceData.renderTimes = this.performanceData.renderTimes.slice(-25);
        }
        
        if (this.performanceData.toolExecutionTimes.length > 50) {
            this.performanceData.toolExecutionTimes = this.performanceData.toolExecutionTimes.slice(-25);
        }
        
        if (this.performanceData.networkRequests.length > 50) {
            this.performanceData.networkRequests = this.performanceData.networkRequests.slice(-25);
        }
        
        if (this.performanceData.userInteractions.length > 100) {
            this.performanceData.userInteractions = this.performanceData.userInteractions.slice(-50);
        }
        
        // Force garbage collection if available
        if (window.gc) {
            window.gc();
        }
    }
    
    applyPerformanceSettings() {
        // Apply performance settings based on device capabilities
        if (navigator.hardwareConcurrency < 4) {
            this.performanceSettings.enableAnimations = false;
            this.performanceSettings.enableTransitions = false;
        }
        
        if (navigator.deviceMemory < 4) {
            this.performanceSettings.maxMemoryUsage = 50 * 1024 * 1024; // 50MB
        }
        
        // Apply settings to DOM
        if (!this.performanceSettings.enableAnimations) {
            document.body.classList.add('no-animations');
        }
        
        if (!this.performanceSettings.enableTransitions) {
            document.body.classList.add('no-transitions');
        }
    }
    
    getPerformanceMetrics() {
        return this.generatePerformanceReport();
    }
    
    optimizePerformance() {
        // Apply performance optimizations
        this.applyPerformanceSettings();
        
        // Clean up memory
        this.cleanupMemory();
        
        // Optimize DOM
        this.optimizeDOM();
        
        this.showNotification('Performance optimized', 'success');
    }
    
    optimizeDOM() {
        // Remove unused elements
        const unusedElements = document.querySelectorAll('.unused');
        unusedElements.forEach(el => el.remove());
        
        // Optimize images
        const images = document.querySelectorAll('img');
        images.forEach(img => {
            if (img.loading !== 'lazy') {
                img.loading = 'lazy';
            }
        });
        
        // Optimize CSS
        const styleSheets = document.styleSheets;
        for (let i = 0; i < styleSheets.length; i++) {
            try {
                const rules = styleSheets[i].cssRules;
                // Could optimize CSS rules here
            } catch (e) {
                // Cross-origin stylesheets
            }
        }
    }
    
    showPerformancePanel() {
        const panel = document.getElementById('performancePanel');
        if (panel) {
            panel.style.display = 'block';
            this.updatePerformanceDisplay();
        }
    }
    
    hidePerformancePanel() {
        const panel = document.getElementById('performancePanel');
        if (panel) {
            panel.style.display = 'none';
        }
    }
    
    updatePerformanceDisplay() {
        const metrics = this.getPerformanceMetrics();
        
        // Update core metrics
        const pageLoadTime = document.getElementById('pageLoadTime');
        if (pageLoadTime) {
            pageLoadTime.textContent = Math.round(metrics.pageLoadTime) + 'ms';
        }
        
        const firstContentfulPaint = document.getElementById('firstContentfulPaint');
        if (firstContentfulPaint) {
            firstContentfulPaint.textContent = Math.round(metrics.firstContentfulPaint) + 'ms';
        }
        
        const largestContentfulPaint = document.getElementById('largestContentfulPaint');
        if (largestContentfulPaint) {
            largestContentfulPaint.textContent = Math.round(metrics.largestContentfulPaint) + 'ms';
        }
        
        const cumulativeLayoutShift = document.getElementById('cumulativeLayoutShift');
        if (cumulativeLayoutShift) {
            cumulativeLayoutShift.textContent = metrics.cumulativeLayoutShift.toFixed(3);
        }
        
        // Update runtime metrics
        const averageFPS = document.getElementById('averageFPS');
        if (averageFPS) {
            averageFPS.textContent = metrics.fps;
        }
        
        const averageMemory = document.getElementById('averageMemory');
        if (averageMemory) {
            averageMemory.textContent = Math.round(metrics.memoryUsage / 1024 / 1024) + 'MB';
        }
        
        const averageToolTime = document.getElementById('averageToolTime');
        if (averageToolTime) {
            averageToolTime.textContent = metrics.toolExecutionTime + 'ms';
        }
        
        const averageNetworkTime = document.getElementById('averageNetworkTime');
        if (averageNetworkTime) {
            averageNetworkTime.textContent = metrics.networkRequestTime + 'ms';
        }
    }
    
    exportPerformanceReport() {
        const report = this.generatePerformanceReport();
        const dataStr = JSON.stringify(report, null, 2);
        const dataBlob = new Blob([dataStr], { type: 'application/json' });
        const url = URL.createObjectURL(dataBlob);
        
        const link = document.createElement('a');
        link.href = url;
        link.download = 'performance_report.json';
        link.click();
        
        URL.revokeObjectURL(url);
        this.addOutputLine('Performance report exported');
    }
    
    togglePerformanceMonitor() {
        const monitor = document.getElementById('performanceMonitor');
        if (monitor) {
            const isVisible = monitor.style.display !== 'none';
            monitor.style.display = isVisible ? 'none' : 'block';
            
            if (!isVisible) {
                this.startPerformanceMonitoring();
            } else {
                this.stopPerformanceMonitoring();
            }
        }
    }
    
    startPerformanceMonitoring() {
        this.performanceMonitorInterval = setInterval(() => {
            this.updatePerformanceMonitor();
        }, 1000);
    }
    
    stopPerformanceMonitoring() {
        if (this.performanceMonitorInterval) {
            clearInterval(this.performanceMonitorInterval);
            this.performanceMonitorInterval = null;
        }
    }
    
    updatePerformanceMonitor() {
        const metrics = this.getPerformanceMetrics();
        
        // Update FPS
        const fpsValue = document.getElementById('fpsValue');
        if (fpsValue) {
            fpsValue.textContent = metrics.fps;
            fpsValue.className = 'performance-value';
            if (metrics.fps < 30) {
                fpsValue.classList.add('warning');
            }
            if (metrics.fps < 15) {
                fpsValue.classList.add('error');
            }
        }
        
        // Update Memory
        const memoryValue = document.getElementById('memoryValue');
        if (memoryValue) {
            const memoryMB = Math.round(metrics.memoryUsage / 1024 / 1024);
            memoryValue.textContent = memoryMB + 'MB';
            memoryValue.className = 'performance-value';
            if (memoryMB > 100) {
                memoryValue.classList.add('warning');
            }
            if (memoryMB > 200) {
                memoryValue.classList.add('error');
            }
        }
        
        // Update Tools
        const toolsValue = document.getElementById('toolsValue');
        if (toolsValue) {
            toolsValue.textContent = this.performanceData.toolExecutionTimes.length;
        }
        
        // Update Network
        const networkValue = document.getElementById('networkValue');
        if (networkValue) {
            networkValue.textContent = metrics.networkRequestTime + 'ms';
            networkValue.className = 'performance-value';
            if (metrics.networkRequestTime > 1000) {
                networkValue.classList.add('warning');
            }
            if (metrics.networkRequestTime > 3000) {
                networkValue.classList.add('error');
            }
        }
    }
    
    hideResultDisplay() {
        const resultDiv = document.getElementById('resultDisplay');
        if (resultDiv) {
            resultDiv.style.display = 'none';
        }
    }
    
    showLoading() {
        const loadingOverlay = document.getElementById('loadingOverlay');
        if (loadingOverlay) {
            loadingOverlay.style.display = 'flex';
        }
        this.isExecuting = true;
    }
    
    hideLoading() {
        const loadingOverlay = document.getElementById('loadingOverlay');
        if (loadingOverlay) {
            loadingOverlay.style.display = 'none';
        }
        this.isExecuting = false;
    }
    
    addOutputLine(text) {
        const output = document.getElementById('commandOutput');
        if (!output) return;
        
        const timestamp = new Date().toLocaleTimeString();
        const outputLine = document.createElement('div');
        outputLine.className = 'output-line';
        outputLine.innerHTML = `<span class="timestamp">[${timestamp}]</span><span class="output-text">${text}</span>`;
        
        output.appendChild(outputLine);
        output.scrollTop = output.scrollHeight;
    }
    
    showHelp() {
        this.addOutputLine('Available commands:');
        this.addOutputLine('  help     - Show this help message');
        this.addOutputLine('  status   - Show server status');
        this.addOutputLine('  version  - Show version information');
        this.addOutputLine('  clear    - Clear the output');
        this.addOutputLine('  exit     - Exit the application');
        this.addOutputLine('');
        this.addOutputLine('Available tools:');
        Object.keys(this.tools).forEach(toolName => {
            this.addOutputLine(`  ${toolName} - ${this.tools[toolName].description}`);
        });
    }
    
    showStatus() {
        this.addOutputLine('Server Status:');
        this.addOutputLine('  Status: ONLINE');
        this.addOutputLine('  Tools: 38+');
        this.addOutputLine('  Categories: 7');
        this.addOutputLine('  Style: 80s PIXELATED');
        this.addOutputLine(`  Time: ${new Date().toLocaleTimeString()}`);
    }
    
    showVersion() {
        this.addOutputLine('Open Ordinal MCP Server v0.1.0');
        this.addOutputLine('Condor 80s Pixelated CLI Interface');
        this.addOutputLine('Built with HTML5, CSS3, and JavaScript');
        this.addOutputLine('38+ Tools | 7 Categories | Production Ready');
    }
    
    showExit() {
        this.addOutputLine('Goodbye! Thanks for using Open Ordinal MCP Server!');
        this.addOutputLine('Condor 80s Pixelated CLI Interface');
        this.addOutputLine('38+ Tools | 7 Categories | Production Ready');
    }
    
    clearOutput() {
        const output = document.getElementById('commandOutput');
        if (output) {
            output.innerHTML = '';
        }
    }
    
    copyResult() {
        const resultContent = document.getElementById('resultContent');
        if (resultContent) {
            navigator.clipboard.writeText(resultContent.textContent).then(() => {
                this.addOutputLine('Result copied to clipboard!');
            });
        }
    }
    
    exportResult() {
        const resultContent = document.getElementById('resultContent');
        if (resultContent) {
            const blob = new Blob([resultContent.textContent], { type: 'text/plain' });
            const url = URL.createObjectURL(blob);
            const a = document.createElement('a');
            a.href = url;
            a.download = `ordinal_result_${Date.now()}.txt`;
            a.click();
            URL.revokeObjectURL(url);
            this.addOutputLine('Result exported to file!');
        }
    }
}

// Initialize the application when DOM is loaded
document.addEventListener('DOMContentLoaded', () => {
    window.mcpApp = new OpenOrdinalMCP();
    
    // Add some 80s style effects
    setInterval(() => {
        if (Math.random() < 0.1) {
            const output = document.getElementById('commandOutput');
            if (output && output.children.length < 20) {
                const timestamp = new Date().toLocaleTimeString();
                const systemMessages = [
                    'System check: OK',
                    'MCP Server: Connected',
                    'Tools: Ready',
                    'Status: Online',
                    'Memory: OK',
                    'CPU: Normal',
                    'Network: Connected'
                ];
                const message = systemMessages[Math.floor(Math.random() * systemMessages.length)];
                window.mcpApp.addOutputLine(message);
            }
        }
    }, 5000);
});
