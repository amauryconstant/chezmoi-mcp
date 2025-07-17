import { Server } from '@modelcontextprotocol/sdk/server/index.js';
import { StdioServerTransport } from '@modelcontextprotocol/sdk/server/stdio.js';
import {
  CallToolRequestSchema,
  ListToolsRequestSchema,
  ErrorCode,
  McpError,
} from '@modelcontextprotocol/sdk/types.js';
import { CommandExecutor } from './utils/executor.js';
import { ResponseFormatter } from './utils/response.js';
import { ToolRegistry } from './tools/registry.js';
import type { ChezmoiResponse, ExecutionContext } from './types/index.js';

export class ChezmoiMcpServer {
  private server: Server;
  private toolRegistry: ToolRegistry;

  constructor() {
    this.server = new Server(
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

    this.toolRegistry = new ToolRegistry();
    this.setupHandlers();
  }

  private setupHandlers(): void {
    // Handle tool listing
    this.server.setRequestHandler(ListToolsRequestSchema, async () => {
      const tools = this.toolRegistry.getAllTools();
      return {
        tools: tools.map(tool => ({
          name: tool.name,
          description: tool.description,
          inputSchema: tool.inputSchema,
        })),
      };
    });

    // Handle tool execution
    this.server.setRequestHandler(CallToolRequestSchema, async (request) => {
      const { name, arguments: args } = request.params;
      
      try {
        const tool = this.toolRegistry.getTool(name);
        if (!tool) {
          throw new McpError(
            ErrorCode.MethodNotFound,
            `Tool '${name}' not found`
          );
        }

        const context: ExecutionContext = {
          working_directory: process.cwd(),
          timeout_ms: 30000,
        };

        const response = await tool.handler(args || {}, context);
        
        return {
          content: [
            {
              type: 'text',
              text: JSON.stringify(response, null, 2),
            },
          ],
        };
      } catch (error) {
        if (error instanceof McpError) {
          throw error;
        }
        
        throw new McpError(
          ErrorCode.InternalError,
          `Tool execution failed: ${error instanceof Error ? error.message : String(error)}`
        );
      }
    });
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

    // Get version info for diagnostics
    const version = await CommandExecutor.getVersion();
    if (version) {
      console.error(`chezmoi-mcp: Using chezmoi version: ${version}`);
    }

    // Register all tools
    await this.toolRegistry.registerAllTools();
    
    console.error(`chezmoi-mcp: Registered ${this.toolRegistry.getToolCount()} tools`);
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
}