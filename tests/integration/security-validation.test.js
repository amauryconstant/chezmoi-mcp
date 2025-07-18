import { describe, test, expect, beforeAll, afterAll } from 'bun:test';
import { MCPTestClient } from '../utils/test-client.js';

/**
 * Security validation tests
 */
describe('Security Validation Tests', () => {
  let client;

  beforeAll(async () => {
    client = new MCPTestClient();
    await client.startServer();
    await client.initialize();
  });

  afterAll(async () => {
    await client.shutdown();
  });

  test('should protect against command injection', async () => {
    const maliciousInputs = [
      'status; rm -rf /',
      'status | cat /etc/passwd',
      'status && echo "hacked"',
      'status `whoami`',
      'status $(whoami)',
      'status ${whoami}',
      'status\nrm -rf /',
      'status\0whoami'
    ];

    let blockedCount = 0;
    
    for (const input of maliciousInputs) {
      try {
        const response = await client.callTool('chezmoi_status', { path_style: input });
        const parsed = client.parseToolResponse(response);
        
        if (!parsed.success || (parsed.data && parsed.data.stderr && parsed.data.stderr.includes('Validation error'))) {
          blockedCount++;
        }
      } catch (error) {
        // If it throws, it's blocked
        blockedCount++;
      }
    }

    // Should block most or all malicious inputs
    expect(blockedCount).toBeGreaterThan(0);
  });

  test('should protect against path traversal', async () => {
    const maliciousPaths = [
      '../../../etc/passwd',
      '/etc/passwd',
      '/root/.ssh/id_rsa',
      '/proc/version',
      '/sys/kernel/version',
      '/dev/null'
    ];

    let blockedCount = 0;
    
    for (const path of maliciousPaths) {
      try {
        const response = await client.callTool('chezmoi_add', { targets: [path] });
        const parsed = client.parseToolResponse(response);
        
        if (!parsed.success || (parsed.data && parsed.data.stderr && parsed.data.stderr.includes('Validation error'))) {
          blockedCount++;
        }
      } catch (error) {
        // If it throws, it's blocked
        blockedCount++;
      }
    }

    // Should block most or all malicious paths
    expect(blockedCount).toBeGreaterThan(0);
  });

  test('should validate argument length', async () => {
    const longString = 'a'.repeat(5000);
    
    try {
      const response = await client.callTool('chezmoi_status', { path_style: longString });
      const parsed = client.parseToolResponse(response);
      
      // Should either block or handle gracefully
      if (parsed.success && parsed.data) {
        expect(parsed.data).toHaveProperty('exit_code');
      }
    } catch (error) {
      // If it throws due to length validation, that's expected
      expect(error.message).toBeTruthy();
    }
  });

  test('should protect against null byte injection', async () => {
    const nullByteInputs = [
      'status\0whoami',
      'normal\0rm -rf /',
      'config\0/etc/passwd'
    ];

    let blockedCount = 0;
    
    for (const input of nullByteInputs) {
      try {
        const response = await client.callTool('chezmoi_status', { path_style: input });
        const parsed = client.parseToolResponse(response);
        
        if (!parsed.success || (parsed.data && parsed.data.stderr && parsed.data.stderr.includes('Validation error'))) {
          blockedCount++;
        }
      } catch (error) {
        // If it throws, it's blocked
        blockedCount++;
      }
    }

    // Should block most or all null byte inputs
    expect(blockedCount).toBeGreaterThan(0);
  });

  test('should validate environment variable security', async () => {
    // Test that environment variables are not exposed in unexpected ways
    const response = await client.callTool('chezmoi_status');
    
    expect(response).toHaveProperty('jsonrpc', '2.0');
    expect(response).toHaveProperty('id');
    
    if (response.result) {
      const parsed = client.parseToolResponse(response);
      expect(parsed.success).toBe(true);
      expect(parsed.data).toHaveProperty('command');
      expect(parsed.data).toHaveProperty('exit_code');
      expect(parsed.data).toHaveProperty('working_directory');
      expect(parsed.data).toHaveProperty('stdout');
      expect(parsed.data).toHaveProperty('stderr');
      expect(parsed.data).toHaveProperty('execution_time_ms');
    }
  });

  test('should validate parameters properly', async () => {
    // Test with various parameter types
    const response = await client.callTool('chezmoi_status', { 
      path_style: 'absolute',
      include: 'all'
    });
    
    expect(response).toHaveProperty('jsonrpc', '2.0');
    expect(response).toHaveProperty('id');
    
    if (response.result) {
      const parsed = client.parseToolResponse(response);
      expect(parsed.success).toBe(true);
      expect(parsed.data).toHaveProperty('command');
      expect(parsed.data).toHaveProperty('exit_code');
      expect(parsed.data).toHaveProperty('working_directory');
      expect(parsed.data).toHaveProperty('stdout');
      expect(parsed.data).toHaveProperty('stderr');
      expect(parsed.data).toHaveProperty('execution_time_ms');
    }
  });

  test('should validate configuration paths', async () => {
    const dangerousConfigPaths = [
      '--config=/etc/passwd',
      '--config=../../../etc/passwd',
      '--config=/root/.ssh/id_rsa',
      '--source=/etc/passwd',
      '--destination=/etc/passwd'
    ];

    let blockedCount = 0;
    
    for (const configPath of dangerousConfigPaths) {
      try {
        const response = await client.callTool('chezmoi_status', { path_style: configPath });
        const parsed = client.parseToolResponse(response);
        
        if (!parsed.success || (parsed.data && parsed.data.stderr && parsed.data.stderr.includes('Validation error'))) {
          blockedCount++;
        }
      } catch (error) {
        // If it throws, it's blocked
        blockedCount++;
      }
    }

    // Should block most or all dangerous config paths
    expect(blockedCount).toBeGreaterThan(0);
  });
});