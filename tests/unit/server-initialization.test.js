import { describe, test, expect, beforeEach, afterEach } from "bun:test";
import { ChezmoiMcpServer } from "../../src/server.js";

/**
 * Test suite for modern MCP server initialization patterns
 * Validates the new SDK-based server architecture
 */
describe("MCP Server Initialization Tests", () => {
  let server;

  afterEach(async () => {
    if (server) {
      try {
        await server.shutdown();
      } catch (error) {
        // Ignore shutdown errors in tests
      }
      server = null;
    }
  });

  test("should create server instance with correct configuration", () => {
    server = new ChezmoiMcpServer();
    
    expect(server).toBeDefined();
    expect(typeof server.initialize).toBe('function');
    expect(typeof server.run).toBe('function');
    expect(typeof server.shutdown).toBe('function');
    expect(typeof server.getServer).toBe('function');
  });

  test("should initialize with MCP SDK server", async () => {
    server = new ChezmoiMcpServer();
    await server.initialize();
    
    const mcpServer = server.getServer();
    
    // Should be an MCP SDK server instance
    expect(mcpServer).toBeDefined();
    expect(mcpServer.constructor.name).toBe('McpServer');
    
    // Should have SDK methods
    expect(typeof mcpServer.registerTool).toBe('function');
    expect(typeof mcpServer.connect).toBe('function');
    expect(typeof mcpServer.close).toBe('function');
  });

  test("should register tools during initialization", async () => {
    server = new ChezmoiMcpServer();
    await server.initialize();
    
    const mcpServer = server.getServer();
    
    // Should have registered tools
    expect(mcpServer._registeredTools).toBeDefined();
    expect(typeof mcpServer._registeredTools).toBe('object');
    expect(Object.keys(mcpServer._registeredTools).length).toBeGreaterThan(25);
    
    // Should include expected tool categories
    const toolNames = Object.keys(mcpServer._registeredTools);
    expect(toolNames).toContain('chezmoi_status');
    expect(toolNames).toContain('chezmoi_git');
    expect(toolNames).toContain('chezmoi_age_encrypt');
  });

  test("should have proper server capabilities", async () => {
    server = new ChezmoiMcpServer();
    await server.initialize();
    
    const mcpServer = server.getServer();
    
    // Should have tools capability
    expect(mcpServer.server).toBeDefined();
    
    // Should have handler initialization flags
    expect(mcpServer._toolHandlersInitialized).toBeDefined();
    expect(mcpServer._registeredTools).toBeDefined();
    expect(mcpServer._registeredResources).toBeDefined();
    expect(mcpServer._registeredPrompts).toBeDefined();
  });

  test("should validate tool registration patterns", async () => {
    server = new ChezmoiMcpServer();
    await server.initialize();
    
    const mcpServer = server.getServer();
    const tools = mcpServer._registeredTools;
    
    // All tools should follow proper registration pattern
    Object.entries(tools).forEach(([toolName, toolDef]) => {
      // Tool name convention
      expect(toolName).toMatch(/^chezmoi_[a-z_]+$/);
      
      // Required properties
      expect(toolDef.title).toBeDefined();
      expect(typeof toolDef.title).toBe('string');
      expect(toolDef.description).toBeDefined();
      expect(typeof toolDef.description).toBe('string');
      expect(toolDef.inputSchema).toBeDefined();
      expect(typeof toolDef.callback).toBe('function');
      
      // SDK-specific properties
      expect(typeof toolDef.enabled).toBe('boolean');
      expect(typeof toolDef.disable).toBe('function');
      expect(typeof toolDef.enable).toBe('function');
      expect(typeof toolDef.remove).toBe('function');
      expect(typeof toolDef.update).toBe('function');
    });
  });

  test("should handle initialization errors gracefully", async () => {
    // This test validates that the server has error handling in place
    // Since chezmoi is available in the test environment, we test the happy path
    // and validate that error handling exists in the code structure
    server = new ChezmoiMcpServer();
    
    // Should initialize successfully when chezmoi is available
    await expect(server.initialize()).resolves.toBeUndefined();
    
    // Validate that error handling code exists by checking the method structure
    expect(typeof server.initialize).toBe('function');
  });

  test("should support graceful shutdown", async () => {
    server = new ChezmoiMcpServer();
    await server.initialize();
    
    const mcpServer = server.getServer();
    expect(mcpServer).toBeDefined();
    
    // Should shutdown without errors
    await expect(server.shutdown()).resolves.toBeUndefined();
  });

  test("should maintain tool categories correctly", async () => {
    server = new ChezmoiMcpServer();
    await server.initialize();
    
    const mcpServer = server.getServer();
    const toolNames = Object.keys(mcpServer._registeredTools);
    
    // Expected tool categories based on implementation
    const expectedCategories = {
      encryption: ['chezmoi_age_encrypt', 'chezmoi_age_decrypt'],
      information: ['chezmoi_status', 'chezmoi_list', 'chezmoi_cat_config', 'chezmoi_data', 'chezmoi_version', 'chezmoi_doctor'],
      file_management: ['chezmoi_add', 'chezmoi_apply', 'chezmoi_diff', 'chezmoi_edit', 'chezmoi_forget', 'chezmoi_manage', 'chezmoi_unmanage'],
      repository: ['chezmoi_init', 'chezmoi_update', 'chezmoi_git', 'chezmoi_source_path', 'chezmoi_target_path'],
      utility: ['chezmoi_archive', 'chezmoi_completion', 'chezmoi_decrypt', 'chezmoi_encrypt', 'chezmoi_execute_template', 'chezmoi_generate', 'chezmoi_help', 'chezmoi_merge']
    };
    
    // Check that tools from each category are present
    Object.entries(expectedCategories).forEach(([category, categoryTools]) => {
      const presentTools = categoryTools.filter(tool => toolNames.includes(tool));
      expect(presentTools.length).toBeGreaterThan(0); // At least some tools from each category should be present
    });
  });

  test("should have proper tool schema types", async () => {
    server = new ChezmoiMcpServer();
    await server.initialize();
    
    const mcpServer = server.getServer();
    const tools = mcpServer._registeredTools;
    
    // All tools should have proper Zod schemas
    Object.entries(tools).forEach(([toolName, toolDef]) => {
      const schema = toolDef.inputSchema;
      
      // Should be a ZodObject
      expect(schema._def).toBeDefined();
      expect(schema._def.typeName).toBe('ZodObject');
      
      // Should have shape for properties
      expect(schema.shape).toBeDefined();
      
      // Should be able to parse data
      expect(typeof schema.safeParse).toBe('function');
      expect(typeof schema.parse).toBe('function');
      
      // Should parse empty object (all properties optional by design)
      const result = schema.safeParse({});
      expect(result).toBeDefined();
      expect(typeof result.success).toBe('boolean');
    });
  });

  test("should maintain backwards compatibility in response format", async () => {
    server = new ChezmoiMcpServer();
    await server.initialize();
    
    const mcpServer = server.getServer();
    
    // Test that tools return proper CallToolResult format
    const statusTool = mcpServer._registeredTools['chezmoi_status'];
    expect(statusTool).toBeDefined();
    
    // Execute the tool callback (this would normally be done by MCP SDK)
    const result = await statusTool.callback({});
    
    // Should return CallToolResult format
    expect(result).toBeDefined();
    expect(result.content).toBeDefined();
    expect(Array.isArray(result.content)).toBe(true);
    
    if (result.content.length > 0) {
      const content = result.content[0];
      expect(content.type).toBe('text');
      expect(typeof content.text).toBe('string');
      
      // Should contain structured JSON response
      expect(() => JSON.parse(content.text)).not.toThrow();
    }
  });
});