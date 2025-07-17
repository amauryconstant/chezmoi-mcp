#!/usr/bin/env node

import { MCPTestClient } from '../utils/test-client.js';
import { TestHelpers } from '../utils/test-helpers.js';

/**
 * Tool execution tests
 */
export class ToolExecutionTests {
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
   * Test chezmoi_status tool
   */
  async testChezmoiStatus() {
    const response = await this.client.callTool('chezmoi_status');
    TestHelpers.assertValidToolResponse(response);
    
    const parsed = this.client.parseToolResponse(response);
    TestHelpers.assertTruthy(parsed.success, 'Status command should succeed');
    TestHelpers.assertValidChezmoiResponse(parsed.data);
    TestHelpers.assertEqual(parsed.data.command, 'chezmoi status', 'Wrong command');
    TestHelpers.assertEqual(parsed.data.exit_code, 0, 'Status should exit with code 0');
  }

  /**
   * Test chezmoi_list tool
   */
  async testChezmoiList() {
    const response = await this.client.callTool('chezmoi_list');
    TestHelpers.assertValidToolResponse(response);
    
    const parsed = this.client.parseToolResponse(response);
    TestHelpers.assertTruthy(parsed.success, 'List command should succeed');
    TestHelpers.assertValidChezmoiResponse(parsed.data);
    TestHelpers.assertEqual(parsed.data.command, 'chezmoi list', 'Wrong command');
    TestHelpers.assertEqual(parsed.data.exit_code, 0, 'List should exit with code 0');
  }

  /**
   * Test chezmoi_cat_config tool
   */
  async testChezmoiCatConfig() {
    const response = await this.client.callTool('chezmoi_cat_config', { format: 'json' });
    TestHelpers.assertValidToolResponse(response);
    
    const parsed = this.client.parseToolResponse(response);
    TestHelpers.assertTruthy(parsed.success, 'Cat config command should succeed');
    TestHelpers.assertValidChezmoiResponse(parsed.data);
    TestHelpers.assertEqual(parsed.data.command, 'chezmoi cat-config --format json', 'Wrong command');
    TestHelpers.assertEqual(parsed.data.exit_code, 0, 'Cat config should exit with code 0');
  }

  /**
   * Test chezmoi_doctor tool
   */
  async testChezmoiDoctor() {
    const response = await this.client.callTool('chezmoi_doctor');
    TestHelpers.assertValidToolResponse(response);
    
    const parsed = this.client.parseToolResponse(response);
    TestHelpers.assertTruthy(parsed.success, 'Doctor command should succeed');
    TestHelpers.assertValidChezmoiResponse(parsed.data);
    TestHelpers.assertEqual(parsed.data.command, 'chezmoi doctor', 'Wrong command');
    TestHelpers.assertEqual(parsed.data.exit_code, 0, 'Doctor should exit with code 0');
  }

  /**
   * Test chezmoi_cd tool
   */
  async testChezmoiCd() {
    const response = await this.client.callTool('chezmoi_cd');
    TestHelpers.assertValidToolResponse(response);
    
    const parsed = this.client.parseToolResponse(response);
    TestHelpers.assertTruthy(parsed.success, 'CD command should succeed');
    TestHelpers.assertValidChezmoiResponse(parsed.data);
    TestHelpers.assertEqual(parsed.data.command, 'chezmoi cd', 'Wrong command');
    TestHelpers.assertEqual(parsed.data.exit_code, 0, 'CD should exit with code 0');
  }

  /**
   * Test tool with array parameters
   */
  async testToolWithArrayParameters() {
    const response = await this.client.callTool('chezmoi_list', { 
      include: ['files', 'dirs'],
      exclude: ['scripts'] 
    });
    TestHelpers.assertValidToolResponse(response);
    
    const parsed = this.client.parseToolResponse(response);
    TestHelpers.assertTruthy(parsed.success, 'List with parameters should succeed');
    TestHelpers.assertValidChezmoiResponse(parsed.data);
    
    // Check that parameters were properly converted to command line arguments
    const command = parsed.data.command;
    TestHelpers.assert(command.includes('--include files'), 'Should include files parameter');
    TestHelpers.assert(command.includes('--include dirs'), 'Should include dirs parameter');
    TestHelpers.assert(command.includes('--exclude scripts'), 'Should include exclude parameter');
  }

  /**
   * Test tool with boolean parameters
   */
  async testToolWithBooleanParameters() {
    const response = await this.client.callTool('chezmoi_list', { 
      recursive: true,
      init: true
    });
    TestHelpers.assertValidToolResponse(response);
    
    const parsed = this.client.parseToolResponse(response);
    TestHelpers.assertTruthy(parsed.success, 'List with boolean parameters should succeed');
    TestHelpers.assertValidChezmoiResponse(parsed.data);
    
    // Check that boolean parameters were properly converted
    const command = parsed.data.command;
    TestHelpers.assert(command.includes('--recursive'), 'Should include recursive flag');
    TestHelpers.assert(command.includes('--init'), 'Should include init flag');
  }

  /**
   * Test tool execution timing
   */
  async testToolExecutionTiming() {
    const response = await this.client.callTool('chezmoi_status');
    TestHelpers.assertValidToolResponse(response);
    
    const parsed = this.client.parseToolResponse(response);
    TestHelpers.assertTruthy(parsed.success, 'Status command should succeed');
    TestHelpers.assertValidChezmoiResponse(parsed.data);
    
    // Check execution time is recorded
    TestHelpers.assertTruthy(parsed.data.execution_time_ms >= 0, 'Execution time should be non-negative');
    TestHelpers.assertTruthy(parsed.data.execution_time_ms < 30000, 'Execution time should be reasonable');
  }

  /**
   * Test tool with missing required parameters
   */
  async testToolWithMissingRequiredParameters() {
    // Test chezmoi_add without required targets parameter
    const response = await this.client.callTool('chezmoi_add');
    TestHelpers.assertValidMCPResponse(response);
    
    // Should return an error
    TestHelpers.assertTruthy(response.error, 'Should return error for missing required parameters');
  }

  /**
   * Test tool output parsing
   */
  async testToolOutputParsing() {
    const response = await this.client.callTool('chezmoi_status');
    TestHelpers.assertValidToolResponse(response);
    
    const parsed = this.client.parseToolResponse(response);
    TestHelpers.assertTruthy(parsed.success, 'Status command should succeed');
    TestHelpers.assertValidChezmoiResponse(parsed.data);
    
    // Check if parsed output exists (depends on whether there are managed files)
    if (parsed.data.parsed_output) {
      TestHelpers.assert(Array.isArray(parsed.data.parsed_output), 'Parsed output should be an array');
    }
  }

  /**
   * Get all tests
   */
  getTests() {
    return [
      { name: 'Chezmoi Status', fn: () => this.testChezmoiStatus() },
      { name: 'Chezmoi List', fn: () => this.testChezmoiList() },
      { name: 'Chezmoi Cat Config', fn: () => this.testChezmoiCatConfig() },
      { name: 'Chezmoi Doctor', fn: () => this.testChezmoiDoctor() },
      { name: 'Chezmoi CD', fn: () => this.testChezmoiCd() },
      { name: 'Tool with Array Parameters', fn: () => this.testToolWithArrayParameters() },
      { name: 'Tool with Boolean Parameters', fn: () => this.testToolWithBooleanParameters() },
      { name: 'Tool Execution Timing', fn: () => this.testToolExecutionTiming() },
      { name: 'Tool with Missing Required Parameters', fn: () => this.testToolWithMissingRequiredParameters() },
      { name: 'Tool Output Parsing', fn: () => this.testToolOutputParsing() }
    ];
  }
}

// Run tests if called directly
if (import.meta.url === `file://${process.argv[1]}`) {
  const testSuite = new ToolExecutionTests();
  
  try {
    await testSuite.setup();
    const results = await TestHelpers.runTestSuite('Tool Execution Tests', testSuite.getTests());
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

export default ToolExecutionTests;