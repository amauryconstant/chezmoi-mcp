import { McpServer } from '@modelcontextprotocol/sdk/server/mcp.js';
import { StdioServerTransport } from '@modelcontextprotocol/sdk/server/stdio.js';
import { CommandExecutor } from './utils/executor.js';

export class ChezmoiMcpServer {
  private server: McpServer;

  constructor() {
    this.server = new McpServer(
      {
        name: 'chezmoi-mcp',
        version: '1.0.0',
      },
      {
        capabilities: {
          tools: {},
        },
      }
    );
  }

  /**
   * Initialize the server and check system requirements
   */
  async initialize(): Promise<void> {
    // Check if chezmoi is available
    const isAvailable = await CommandExecutor.isChezmoiAvailable();
    if (!isAvailable) {
      throw new Error('chezmoi command not found in PATH. Please install chezmoi first.');
    }

    // Get version info for diagnostics (graceful failure)
    try {
      const version = await CommandExecutor.getVersion();
      if (version) {
        console.error(`chezmoi-mcp: Using chezmoi version: ${version}`);
      } else {
        console.error('chezmoi-mcp: Warning - Could not retrieve chezmoi version');
      }
    } catch (error) {
      console.error('chezmoi-mcp: Warning - Failed to get chezmoi version:', error instanceof Error ? error.message : String(error));
    }

    // Register all tools (will be implemented in separate files)
    await this.registerAllTools();
    
    console.error(`chezmoi-mcp: Registered tools successfully`);
  }

  /**
   * Register all chezmoi tools with the server
   */
  private async registerAllTools(): Promise<void> {
    // Import and register all tool categories
    const { registerEncryptionTools } = await import('./tools/encryption.js');
    const { registerInformationTools } = await import('./tools/information.js');
    const { registerFileManagementTools } = await import('./tools/file-management.js');
    const { registerRepositoryTools } = await import('./tools/repository.js');
    const { registerUtilityTools } = await import('./tools/utility.js');
    
    registerEncryptionTools(this.server);
    registerInformationTools(this.server);
    registerFileManagementTools(this.server);
    registerRepositoryTools(this.server);
    registerUtilityTools(this.server);
  }

  /**
   * Start the server
   */
  async run(): Promise<void> {
    const transport = new StdioServerTransport();
    await this.server.connect(transport);
    
    console.error('chezmoi-mcp: Server started and connected');
  }

  /**
   * Gracefully shutdown the server
   */
  async shutdown(): Promise<void> {
    await this.server.close();
    console.error('chezmoi-mcp: Server shutdown complete');
  }

  /**
   * Get the underlying McpServer instance for advanced operations
   */
  getServer(): McpServer {
    return this.server;
  }
}