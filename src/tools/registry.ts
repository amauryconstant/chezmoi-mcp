import type { ToolHandler } from '../types/index.js';
import { FileManagementTools } from './file-management.js';
import { InformationTools } from './information.js';
import { RepositoryTools } from './repository.js';
import { UtilityTools } from './utility.js';
import { EncryptionTools } from './encryption.js';

export class ToolRegistry {
  private tools: Map<string, ToolHandler> = new Map();

  /**
   * Register a single tool
   */
  registerTool(tool: ToolHandler): void {
    if (this.tools.has(tool.name)) {
      throw new Error(`Tool '${tool.name}' is already registered`);
    }
    this.tools.set(tool.name, tool);
  }

  /**
   * Register multiple tools
   */
  registerTools(tools: ToolHandler[]): void {
    for (const tool of tools) {
      this.registerTool(tool);
    }
  }

  /**
   * Get a tool by name
   */
  getTool(name: string): ToolHandler | undefined {
    return this.tools.get(name);
  }

  /**
   * Get all registered tools
   */
  getAllTools(): ToolHandler[] {
    return Array.from(this.tools.values());
  }

  /**
   * Get the number of registered tools
   */
  getToolCount(): number {
    return this.tools.size;
  }

  /**
   * Check if a tool is registered
   */
  hasTool(name: string): boolean {
    return this.tools.has(name);
  }

  /**
   * Get tools by category
   */
  getToolsByCategory(category: string): ToolHandler[] {
    return Array.from(this.tools.values()).filter(tool => 
      tool.name.startsWith(`chezmoi_${category}_`)
    );
  }

  /**
   * Register all available tools
   */
  async registerAllTools(): Promise<void> {
    // Register file management tools
    const fileManagementTools = new FileManagementTools();
    this.registerTools(fileManagementTools.getTools());

    // Register information tools
    const informationTools = new InformationTools();
    this.registerTools(informationTools.getTools());

    // Register repository tools
    const repositoryTools = new RepositoryTools();
    this.registerTools(repositoryTools.getTools());

    // Register utility tools
    const utilityTools = new UtilityTools();
    this.registerTools(utilityTools.getTools());

    // Register encryption tools
    const encryptionTools = new EncryptionTools();
    this.registerTools(encryptionTools.getTools());
  }

  /**
   * Clear all registered tools
   */
  clear(): void {
    this.tools.clear();
  }

  /**
   * Get tool names by pattern
   */
  getToolNames(pattern?: RegExp): string[] {
    const names = Array.from(this.tools.keys());
    if (pattern) {
      return names.filter(name => pattern.test(name));
    }
    return names;
  }
}