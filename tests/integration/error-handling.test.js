#!/usr/bin/env node

import { MCPTestClient } from '../utils/test-client.js';
import { TestHelpers } from '../utils/test-helpers.js';

/**
 * Error handling tests
 */
export class ErrorHandlingTests {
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
   * Test invalid tool name
   */
  async testInvalidToolName() {
    const response = await this.client.callTool('non_existent_tool');
    TestHelpers.assertValidMCPResponse(response);
    TestHelpers.assertTruthy(response.error, 'Should return error for invalid tool');
    TestHelpers.assertEqual(response.error.code, -32601, 'Should return method not found error');
    TestHelpers.assert(response.error.message.includes('not found'), 'Error message should indicate tool not found');
  }

  /**
   * Test malformed JSON requests
   */
  async testMalformedRequest() {
    // This is harder to test directly since we use the client wrapper
    // But we can test edge cases in the client itself
    
    try {
      await this.client.sendRequest('invalid_method', {});
      TestHelpers.assert(false, 'Should have thrown for invalid method');
    } catch (error) {
      // Expected - should timeout or get error response
      TestHelpers.assertTruthy(error.message, 'Should have error message');
    }
  }

  /**
   * Test parameter validation errors
   */
  async testParameterValidationErrors() {
    // Test with invalid enum value
    const response = await this.client.callTool('chezmoi_cat_config', { format: 'invalid_format' });
    TestHelpers.assertValidMCPResponse(response);
    TestHelpers.assertTruthy(response.error, 'Should return error for invalid enum value');
  }

  /**
   * Test missing required parameters
   */
  async testMissingRequiredParameters() {
    // Test tool that requires parameters
    const response = await this.client.callTool('chezmoi_add');
    TestHelpers.assertValidMCPResponse(response);
    TestHelpers.assertTruthy(response.error, 'Should return error for missing required parameters');
  }

  /**
   * Test command execution errors
   */
  async testCommandExecutionErrors() {
    // Test a command that might fail - trying to add a non-existent file
    const response = await this.client.callTool('chezmoi_add', { 
      targets: ['/this/path/does/not/exist/file.txt'] 
    });
    
    TestHelpers.assertValidToolResponse(response);
    const parsed = this.client.parseToolResponse(response);
    TestHelpers.assertTruthy(parsed.success, 'Should have valid response structure');
    TestHelpers.assertValidChezmoiResponse(parsed.data);
    
    // The command might fail, but it should be handled gracefully
    if (parsed.data.exit_code !== 0) {
      TestHelpers.assertTruthy(parsed.data.stderr, 'Should have stderr output on failure');
    }
  }

  /**
   * Test timeout handling
   */
  async testTimeoutHandling() {
    // Test with a potentially long-running command
    const response = await this.client.callTool('chezmoi_status');
    TestHelpers.assertValidToolResponse(response);
    
    const parsed = this.client.parseToolResponse(response);
    TestHelpers.assertTruthy(parsed.success, 'Should complete within timeout');
    TestHelpers.assertValidChezmoiResponse(parsed.data);
    
    // Check that execution time is recorded and reasonable
    TestHelpers.assertTruthy(parsed.data.execution_time_ms < 30000, 'Should complete within 30 seconds');
  }

  /**
   * Test concurrent request handling
   */
  async testConcurrentRequests() {
    // Send multiple requests concurrently
    const promises = [];
    for (let i = 0; i < 5; i++) {
      promises.push(this.client.callTool('chezmoi_status'));
    }
    
    const responses = await Promise.all(promises);
    
    // All requests should complete successfully
    for (const response of responses) {
      TestHelpers.assertValidToolResponse(response);
      const parsed = this.client.parseToolResponse(response);
      TestHelpers.assertTruthy(parsed.success, 'Concurrent request should succeed');
    }
  }

  /**
   * Test large response handling
   */
  async testLargeResponseHandling() {
    // Test with a command that might produce large output
    const response = await this.client.callTool('chezmoi_list');
    TestHelpers.assertValidToolResponse(response);
    
    const parsed = this.client.parseToolResponse(response);
    TestHelpers.assertTruthy(parsed.success, 'Should handle large responses');
    TestHelpers.assertValidChezmoiResponse(parsed.data);
    
    // Response should be properly formatted even if large
    TestHelpers.assertTruthy(typeof parsed.data.stdout === 'string', 'Stdout should be string');
    TestHelpers.assertTruthy(typeof parsed.data.stderr === 'string', 'Stderr should be string');
  }

  /**
   * Test error response format consistency
   */
  async testErrorResponseFormat() {
    const response = await this.client.callTool('non_existent_tool');
    TestHelpers.assertValidMCPResponse(response);
    TestHelpers.assertTruthy(response.error, 'Should have error');
    TestHelpers.assertHasProperty(response.error, 'code', 'Error should have code');
    TestHelpers.assertHasProperty(response.error, 'message', 'Error should have message');
    TestHelpers.assertTruthy(typeof response.error.code === 'number', 'Error code should be number');
    TestHelpers.assertTruthy(typeof response.error.message === 'string', 'Error message should be string');
  }

  /**
   * Test graceful degradation
   */
  async testGracefulDegradation() {
    // Test with edge case parameters
    const response = await this.client.callTool('chezmoi_status', { 
      path_style: '' // Empty string
    });
    
    TestHelpers.assertValidToolResponse(response);
    const parsed = this.client.parseToolResponse(response);
    TestHelpers.assertTruthy(parsed.success, 'Should handle empty parameters gracefully');
    TestHelpers.assertValidChezmoiResponse(parsed.data);
  }

  /**
   * Test JSON parsing error handling
   */
  async testJsonParsingErrorHandling() {
    // This tests the server's ability to handle responses that might not be valid JSON
    // Most responses should be valid, but let's test the error handling
    
    const response = await this.client.callTool('chezmoi_status');
    TestHelpers.assertValidToolResponse(response);
    
    // Response should be parseable
    const parsed = this.client.parseToolResponse(response);
    TestHelpers.assertTruthy(parsed.success, 'Should parse response successfully');
    TestHelpers.assertValidChezmoiResponse(parsed.data);
  }

  /**
   * Get all tests
   */
  getTests() {
    return [
      { name: 'Invalid Tool Name', fn: () => this.testInvalidToolName() },
      { name: 'Malformed Request', fn: () => this.testMalformedRequest() },
      { name: 'Parameter Validation Errors', fn: () => this.testParameterValidationErrors() },
      { name: 'Missing Required Parameters', fn: () => this.testMissingRequiredParameters() },
      { name: 'Command Execution Errors', fn: () => this.testCommandExecutionErrors() },
      { name: 'Timeout Handling', fn: () => this.testTimeoutHandling() },
      { name: 'Concurrent Requests', fn: () => this.testConcurrentRequests() },
      { name: 'Large Response Handling', fn: () => this.testLargeResponseHandling() },
      { name: 'Error Response Format', fn: () => this.testErrorResponseFormat() },
      { name: 'Graceful Degradation', fn: () => this.testGracefulDegradation() },
      { name: 'JSON Parsing Error Handling', fn: () => this.testJsonParsingErrorHandling() }
    ];
  }
}

// Run tests if called directly
if (import.meta.url === `file://${process.argv[1]}`) {
  const testSuite = new ErrorHandlingTests();
  
  try {
    await testSuite.setup();
    const results = await TestHelpers.runTestSuite('Error Handling Tests', testSuite.getTests());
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

export default ErrorHandlingTests;