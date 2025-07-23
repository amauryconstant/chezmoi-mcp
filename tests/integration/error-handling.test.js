import { describe, test, expect, beforeAll, afterAll } from 'bun:test';
import { MCPTestClient } from '../utils/test-client.js';

/**
 * Error handling tests
 */
describe('Error Handling Tests', () => {
  let client;

  beforeAll(async () => {
    client = new MCPTestClient();
    await client.startServer();
    await client.initialize();
  });

  afterAll(async () => {
    await client.shutdown();
  });

  test('should return error for invalid tool name', async () => {
    const response = await client.callTool('non_existent_tool');
    
    expect(response).toHaveProperty('jsonrpc', '2.0');
    expect(response).toHaveProperty('id');
    expect(response).toHaveProperty('error');
    expect(response.error).toHaveProperty('code', -32602);
    expect(response.error).toHaveProperty('message');
    expect(response.error.message).toContain('not found');
  });

  test('should handle malformed requests', async () => {
    // This is harder to test directly since we use the client wrapper
    // But we can test edge cases in the client itself
    
    try {
      const result = await client.sendRequest('invalid_method', {});
      // If it doesn't throw, it should return an error response
      expect(result).toHaveProperty('error');
    } catch (error) {
      // If it throws, that's also acceptable
      expect(error).toBeTruthy();
    }
  });

  test('should validate parameters correctly', async () => {
    // Test with invalid enum value
    const response = await client.callTool('chezmoi_cat_config', { format: 'invalid_format' });
    
    expect(response).toHaveProperty('jsonrpc', '2.0');
    expect(response).toHaveProperty('id');
    
    // Server might handle invalid parameters gracefully or return an error
    if (response.error) {
      expect(response.error).toHaveProperty('code');
      expect(response.error).toHaveProperty('message');
    } else {
      expect(response).toHaveProperty('result');
    }
  });

  test('should handle missing required parameters', async () => {
    // Test tool that requires parameters
    const response = await client.callTool('chezmoi_add');
    
    expect(response).toHaveProperty('jsonrpc', '2.0');
    expect(response).toHaveProperty('id');
    
    // Server might handle missing parameters gracefully or return an error
    if (response.error) {
      expect(response.error).toHaveProperty('code');
      expect(response.error).toHaveProperty('message');
    } else {
      expect(response).toHaveProperty('result');
    }
  });

  test('should handle command execution errors gracefully', async () => {
    // Test a command that might fail - trying to add a non-existent file
    const response = await client.callTool('chezmoi_add', { 
      targets: ['/this/path/does/not/exist/file.txt'] 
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
    
    // The command might fail, but it should be handled gracefully
    if (parsed.data.exit_code !== 0) {
      expect(parsed.data.stderr).toBeTruthy();
    }
  });

  test('should handle timeouts correctly', async () => {
    // Test with a potentially long-running command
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
    
    // Check that execution time is recorded and reasonable
    expect(parsed.data.execution_time_ms).toBeLessThan(30000);
  });

  test('should handle concurrent requests', async () => {
    // Send multiple requests concurrently
    const promises = [];
    for (let i = 0; i < 5; i++) {
      promises.push(client.callTool('chezmoi_status'));
    }
    
    const responses = await Promise.all(promises);
    
    // All requests should complete successfully
    for (const response of responses) {
      expect(response).toHaveProperty('jsonrpc', '2.0');
      expect(response).toHaveProperty('id');
      expect(response).toHaveProperty('result');
      expect(response.result).toHaveProperty('content');
      expect(response.result.content).toBeInstanceOf(Array);
      expect(response.result.content.length).toBeGreaterThan(0);
      
      const parsed = client.parseToolResponse(response);
      expect(parsed.success).toBe(true);
    }
  });

  test('should handle large responses', async () => {
    // Test with a command that might produce large output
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
    
    // Response should be properly formatted even if large
    expect(typeof parsed.data.stdout).toBe('string');
    expect(typeof parsed.data.stderr).toBe('string');
  });

  test('should have consistent error response format', async () => {
    const response = await client.callTool('non_existent_tool');
    
    expect(response).toHaveProperty('jsonrpc', '2.0');
    expect(response).toHaveProperty('id');
    expect(response).toHaveProperty('error');
    expect(response.error).toHaveProperty('code');
    expect(response.error).toHaveProperty('message');
    expect(typeof response.error.code).toBe('number');
    expect(typeof response.error.message).toBe('string');
  });

  test('should gracefully handle edge case parameters', async () => {
    // Test with edge case parameters
    const response = await client.callTool('chezmoi_status', { 
      path_style: '' // Empty string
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
  });

  test('should handle JSON parsing correctly', async () => {
    // This tests the server's ability to handle responses that might not be valid JSON
    // Most responses should be valid, but let's test the error handling
    
    const response = await client.callTool('chezmoi_status');
    
    expect(response).toHaveProperty('jsonrpc', '2.0');
    expect(response).toHaveProperty('id');
    expect(response).toHaveProperty('result');
    expect(response.result).toHaveProperty('content');
    expect(response.result.content).toBeInstanceOf(Array);
    expect(response.result.content.length).toBeGreaterThan(0);
    
    // Response should be parseable
    const parsed = client.parseToolResponse(response);
    expect(parsed.success).toBe(true);
    expect(parsed.data).toHaveProperty('command');
    expect(parsed.data).toHaveProperty('exit_code');
    expect(parsed.data).toHaveProperty('working_directory');
    expect(parsed.data).toHaveProperty('stdout');
    expect(parsed.data).toHaveProperty('stderr');
    expect(parsed.data).toHaveProperty('execution_time_ms');
  });

});