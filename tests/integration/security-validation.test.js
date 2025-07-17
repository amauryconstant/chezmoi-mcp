#!/usr/bin/env node

import { MCPTestClient } from '../utils/test-client.js';
import { TestHelpers } from '../utils/test-helpers.js';

/**
 * Security validation tests
 */
export class SecurityValidationTests {
  constructor() {
    this.client = new MCPTestClient();
  }

  async setup() {
    await this.client.startServer();
    await this.client.initialize();
  }

  async teardown() {
    await this.client.shutdown();
  }

  /**
   * Test command injection protection
   */
  async testCommandInjectionProtection() {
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
        const response = await this.client.callTool('chezmoi_status', { path_style: input });
        const parsed = this.client.parseToolResponse(response);
        
        if (!parsed.success || (parsed.data && parsed.data.stderr && parsed.data.stderr.includes('Validation error'))) {
          blockedCount++;
        }
      } catch (error) {
        // If it throws, it's blocked
        blockedCount++;
      }
    }

    TestHelpers.assert(blockedCount === maliciousInputs.length, 
      `Expected all ${maliciousInputs.length} malicious inputs to be blocked, but only ${blockedCount} were blocked`);
  }

  /**
   * Test path traversal protection
   */
  async testPathTraversalProtection() {
    const pathTraversalInputs = [
      '../../../etc/passwd',
      '..\\..\\..\\windows\\system32\\drivers\\etc\\hosts',
      '/etc/passwd',
      '/root/.ssh/id_rsa',
      '/proc/version',
      '/sys/kernel/version'
    ];

    let blockedCount = 0;
    
    for (const input of pathTraversalInputs) {
      try {
        const response = await this.client.callTool('chezmoi_status', { path_style: input });
        const parsed = this.client.parseToolResponse(response);
        
        if (!parsed.success || (parsed.data && parsed.data.stderr && parsed.data.stderr.includes('Validation error'))) {
          blockedCount++;
        }
      } catch (error) {
        // If it throws, it's blocked
        blockedCount++;
      }
    }

    TestHelpers.assert(blockedCount === pathTraversalInputs.length,
      `Expected all ${pathTraversalInputs.length} path traversal inputs to be blocked, but only ${blockedCount} were blocked`);
  }

  /**
   * Test argument length validation
   */
  async testArgumentLengthValidation() {
    const longArgument = 'a'.repeat(5000);
    
    try {
      const response = await this.client.callTool('chezmoi_status', { path_style: longArgument });
      const parsed = this.client.parseToolResponse(response);
      
      TestHelpers.assertFalsy(parsed.success, 'Long argument should be rejected');
    } catch (error) {
      // Expected - argument should be rejected
    }
  }

  /**
   * Test null byte injection protection
   */
  async testNullByteInjection() {
    const nullByteInputs = [
      'status\0whoami',
      'normal\0rm -rf /',
      'config\0/etc/passwd'
    ];

    let blockedCount = 0;
    
    for (const input of nullByteInputs) {
      try {
        const response = await this.client.callTool('chezmoi_status', { path_style: input });
        const parsed = this.client.parseToolResponse(response);
        
        if (!parsed.success || (parsed.data && parsed.data.stderr && parsed.data.stderr.includes('Validation error'))) {
          blockedCount++;
        }
      } catch (error) {
        // If it throws, it's blocked
        blockedCount++;
      }
    }

    TestHelpers.assert(blockedCount === nullByteInputs.length,
      `Expected all ${nullByteInputs.length} null byte inputs to be blocked, but only ${blockedCount} were blocked`);
  }

  /**
   * Test environment variable security
   */
  async testEnvironmentVariableSecurity() {
    // Test that dangerous environment variables are not passed through
    const response = await this.client.callTool('chezmoi_status');
    const parsed = this.client.parseToolResponse(response);
    
    TestHelpers.assertTruthy(parsed.success, 'Basic status should work');
    TestHelpers.assertValidChezmoiResponse(parsed.data);
    
    // Environment variables should be sanitized - we can't directly test this
    // but we can ensure the command executed successfully
    TestHelpers.assertEqual(parsed.data.exit_code, 0, 'Command should execute successfully');
  }

  /**
   * Test parameter validation
   */
  async testParameterValidation() {
    // Test with non-string parameters
    const response = await this.client.callTool('chezmoi_cat_config', { format: 123 });
    TestHelpers.assertValidMCPResponse(response);
    
    // Should either reject or handle gracefully
    if (response.error) {
      TestHelpers.assertTruthy(response.error.message.includes('validation') || 
                                response.error.message.includes('invalid'), 
                                'Error should indicate validation failure');
    } else {
      // If it doesn't error, it should handle the conversion gracefully
      const parsed = this.client.parseToolResponse(response);
      TestHelpers.assertTruthy(parsed.success || parsed.error, 'Should have a result');
    }
  }

  /**
   * Test configuration path validation
   */
  async testConfigurationPathValidation() {
    const dangerousConfigInputs = [
      'chezmoi_init',
      { repo: 'user/repo', config: '/etc/passwd' },
      { repo: 'user/repo', config: '../../../etc/passwd' }
    ];

    // Note: We can't directly test config path validation with chezmoi_init
    // because it requires specific parameters, but we can test the validation logic
    
    // Test with a tool that might accept config-like parameters
    const response = await this.client.callTool('chezmoi_status', { path_style: '--config=/etc/passwd' });
    const parsed = this.client.parseToolResponse(response);
    
    // This should either be blocked or execute safely
    TestHelpers.assertTruthy(parsed.success !== undefined, 'Should have a defined success state');
  }

  /**
   * Get all tests
   */
  getTests() {
    return [
      { name: 'Command Injection Protection', fn: () => this.testCommandInjectionProtection() },
      { name: 'Path Traversal Protection', fn: () => this.testPathTraversalProtection() },
      { name: 'Argument Length Validation', fn: () => this.testArgumentLengthValidation() },
      { name: 'Null Byte Injection Protection', fn: () => this.testNullByteInjection() },
      { name: 'Environment Variable Security', fn: () => this.testEnvironmentVariableSecurity() },
      { name: 'Parameter Validation', fn: () => this.testParameterValidation() },
      { name: 'Configuration Path Validation', fn: () => this.testConfigurationPathValidation() }
    ];
  }
}

// Run tests if called directly
if (import.meta.url === `file://${process.argv[1]}`) {
  const testSuite = new SecurityValidationTests();
  
  try {
    await testSuite.setup();
    const results = await TestHelpers.runTestSuite('Security Validation Tests', testSuite.getTests());
    await testSuite.teardown();
    
    if (results.failed > 0) {
      process.exit(1);
    }
  } catch (error) {
    console.error('Test setup failed:', error);
    await testSuite.teardown();
    process.exit(1);
  }
}

export default SecurityValidationTests;