import { describe, test, expect, beforeAll, afterAll } from 'bun:test';
import { MCPTestClient } from '../utils/test-client.js';

/**
 * Tool execution tests
 */
describe('Tool Execution Tests', () => {
  let client;

  beforeAll(async () => {
    client = new MCPTestClient();
    await client.startServer();
    await client.initialize();
  });

  afterAll(async () => {
    await client.shutdown();
  });

  test('should execute chezmoi status', async () => {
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
    expect(parsed.data.exit_code).toBe(0);
  });

  test('should execute chezmoi list', async () => {
    const response = await client.callTool('chezmoi_list');
    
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
    expect(parsed.data.command).toBe('chezmoi list');
    expect(parsed.data.exit_code).toBe(0);
  });

  test('should execute chezmoi config', async () => {
    const response = await client.callTool('chezmoi_cat_config');
    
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
    expect(parsed.data.command).toBe('chezmoi cat-config');
    expect(parsed.data.exit_code).toBe(0);
  });

  test('should execute chezmoi data', async () => {
    const response = await client.callTool('chezmoi_data');
    
    expect(response).toHaveProperty('jsonrpc', '2.0');
    expect(response).toHaveProperty('id');
    
    // This command might return an error or result depending on setup
    if (response.error) {
      expect(response.error).toHaveProperty('code');
      expect(response.error).toHaveProperty('message');
    } else {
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
      expect(parsed.data.command).toBe('chezmoi data');
    }
  });

  test('should execute chezmoi doctor', async () => {
    const response = await client.callTool('chezmoi_doctor');
    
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
    expect(parsed.data.command).toBe('chezmoi doctor');
  });

  test('should execute chezmoi version', async () => {
    const response = await client.callTool('chezmoi_version');
    
    expect(response).toHaveProperty('jsonrpc', '2.0');
    expect(response).toHaveProperty('id');
    
    // This command might return an error or result depending on setup
    if (response.error) {
      expect(response.error).toHaveProperty('code');
      expect(response.error).toHaveProperty('message');
    } else {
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
      expect(parsed.data.command).toBe('chezmoi --version');
      expect(parsed.data.exit_code).toBe(0);
    }
  });

  test('should handle tool parameters correctly', async () => {
    const response = await client.callTool('chezmoi_status', { 
      path_style: 'absolute',
      include: ['files']
    });
    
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
    expect(parsed.data.command).toContain('chezmoi status');
  });

  test('should validate execution time is reasonable', async () => {
    const response = await client.callTool('chezmoi_status');
    
    expect(response).toHaveProperty('jsonrpc', '2.0');
    expect(response).toHaveProperty('id');
    expect(response).toHaveProperty('result');
    
    const parsed = client.parseToolResponse(response);
    expect(parsed.success).toBe(true);
    expect(parsed.data).toHaveProperty('execution_time_ms');
    expect(parsed.data.execution_time_ms).toBeGreaterThan(0);
    expect(parsed.data.execution_time_ms).toBeLessThan(10000); // Should complete within 10 seconds
  });
});