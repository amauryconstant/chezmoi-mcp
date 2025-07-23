import { describe, test, expect, beforeAll, afterAll } from 'bun:test';
import { MCPTestClient } from '../utils/test-client.js';

/**
 * Basic MCP server functionality tests
 */
describe('Basic Functionality Tests', () => {
  let client;

  beforeAll(async () => {
    client = new MCPTestClient();
    await client.startServer();
  });

  afterAll(async () => {
    await client.shutdown();
  });

  test('should initialize server correctly', async () => {
    const response = await client.initialize();
    
    expect(response).toHaveProperty('jsonrpc', '2.0');
    expect(response).toHaveProperty('id');
    expect(response).toHaveProperty('result');
    expect(response.result).toHaveProperty('serverInfo');
    expect(response.result.serverInfo).toHaveProperty('name', 'chezmoi-mcp');
    expect(response.result.serverInfo).toHaveProperty('version', '1.0.0');
    expect(response.result).toHaveProperty('capabilities');
    expect(response.result.capabilities).toHaveProperty('tools');
  });

  test('should list tools correctly', async () => {
    await client.initialize();
    const tools = await client.listTools();
    
    expect(Array.isArray(tools)).toBe(true);
    expect(tools.length).toBeGreaterThan(0);
    
    // Check first tool structure
    const firstTool = tools[0];
    expect(firstTool).toHaveProperty('name');
    expect(firstTool).toHaveProperty('description');
    expect(firstTool).toHaveProperty('inputSchema');
    
    // Check for specific expected tools
    const toolNames = tools.map(t => t.name);
    expect(toolNames).toContain('chezmoi_status');
    expect(toolNames).toContain('chezmoi_list');
    expect(toolNames).toContain('chezmoi_add');
    expect(toolNames).toContain('chezmoi_apply');
  });

  test('should execute basic tools', async () => {
    await client.initialize();
    
    // Test chezmoi_status (should always work)
    const response = await client.callTool('chezmoi_status');
    
    expect(response).toHaveProperty('jsonrpc', '2.0');
    expect(response).toHaveProperty('id');
    expect(response).toHaveProperty('result');
    expect(response.result).toHaveProperty('content');
    expect(response.result.content).toBeInstanceOf(Array);
    expect(response.result.content.length).toBeGreaterThan(0);
    
    const parsed = client.parseToolResponse(response);
    expect(parsed.success).toBe(true);
    expect(parsed.data).toHaveProperty('command');
    expect(parsed.data).toHaveProperty('exit_code');
    expect(parsed.data).toHaveProperty('working_directory');
    expect(parsed.data).toHaveProperty('stdout');
    expect(parsed.data).toHaveProperty('stderr');
    expect(parsed.data).toHaveProperty('execution_time_ms');
    expect(parsed.data.command).toBe('chezmoi status');
  });

  test('should handle tools with parameters', async () => {
    await client.initialize();
    
    // Test chezmoi_cat_config with JSON format
    const response = await client.callTool('chezmoi_cat_config', { format: 'json' });
    
    expect(response).toHaveProperty('jsonrpc', '2.0');
    expect(response).toHaveProperty('id');
    expect(response).toHaveProperty('result');
    expect(response.result).toHaveProperty('content');
    expect(response.result.content).toBeInstanceOf(Array);
    expect(response.result.content.length).toBeGreaterThan(0);
    
    const parsed = client.parseToolResponse(response);
    expect(parsed.success).toBe(true);
    expect(parsed.data).toHaveProperty('command');
    expect(parsed.data).toHaveProperty('exit_code');
    expect(parsed.data).toHaveProperty('working_directory');
    expect(parsed.data).toHaveProperty('stdout');
    expect(parsed.data).toHaveProperty('stderr');
    expect(parsed.data).toHaveProperty('execution_time_ms');
    expect(parsed.data.command).toBe('chezmoi cat-config --format json');
  });

  test('should handle invalid tool calls', async () => {
    await client.initialize();
    
    const response = await client.callTool('non_existent_tool');
    
    expect(response).toHaveProperty('jsonrpc', '2.0');
    expect(response).toHaveProperty('id');
    expect(response).toHaveProperty('error');
    expect(response.error).toHaveProperty('code', -32602);
    expect(response.error).toHaveProperty('message');
  });

  test('should handle invalid parameters', async () => {
    await client.initialize();
    
    // Test chezmoi_cat_config with invalid format
    const response = await client.callTool('chezmoi_cat_config', { format: 'invalid' });
    
    expect(response).toHaveProperty('jsonrpc', '2.0');
    expect(response).toHaveProperty('id');
    // This should either return an error or handle it gracefully
    if (response.error) {
      expect(response.error).toHaveProperty('code');
      expect(response.error).toHaveProperty('message');
    } else {
      expect(response).toHaveProperty('result');
    }
  });
});