#!/usr/bin/env node

import { MCPTestClient } from '../utils/test-client.js';
import { TestHelpers } from '../utils/test-helpers.js';

/**
 * Basic MCP server functionality tests
 */
export class BasicFunctionalityTests {
  constructor() {
    this.client = new MCPTestClient();
  }

  async setup() {
    await this.client.startServer();
  }

  async teardown() {
    await this.client.shutdown();
  }

  /**
   * Test server initialization
   */
  async testServerInitialization() {
    const response = await this.client.initialize();
    
    TestHelpers.assertValidMCPResponse(response);
    TestHelpers.assertHasProperty(response.result, 'serverInfo', 'Missing serverInfo');
    TestHelpers.assertEqual(response.result.serverInfo.name, 'chezmoi-mcp', 'Wrong server name');
    TestHelpers.assertEqual(response.result.serverInfo.version, '1.0.0', 'Wrong server version');
    TestHelpers.assertHasProperty(response.result, 'capabilities', 'Missing capabilities');
    TestHelpers.assertHasProperty(response.result.capabilities, 'tools', 'Missing tools capability');
  }

  /**
   * Test tool listing
   */
  async testToolListing() {
    await this.client.initialize();
    const tools = await this.client.listTools();
    
    TestHelpers.assert(Array.isArray(tools), 'Tools should be an array');
    TestHelpers.assert(tools.length > 0, 'Should have at least one tool');
    
    // Check first tool structure
    const firstTool = tools[0];
    TestHelpers.assertHasProperty(firstTool, 'name', 'Tool missing name');
    TestHelpers.assertHasProperty(firstTool, 'description', 'Tool missing description');
    TestHelpers.assertHasProperty(firstTool, 'inputSchema', 'Tool missing inputSchema');
    
    // Check for specific expected tools
    const toolNames = tools.map(t => t.name);
    TestHelpers.assertContains(toolNames, 'chezmoi_status', 'Missing chezmoi_status tool');
    TestHelpers.assertContains(toolNames, 'chezmoi_list', 'Missing chezmoi_list tool');
    TestHelpers.assertContains(toolNames, 'chezmoi_add', 'Missing chezmoi_add tool');
    TestHelpers.assertContains(toolNames, 'chezmoi_apply', 'Missing chezmoi_apply tool');
  }

  /**
   * Test basic tool execution
   */
  async testBasicToolExecution() {
    await this.client.initialize();
    
    // Test chezmoi_status (should always work)
    const response = await this.client.callTool('chezmoi_status');
    TestHelpers.assertValidToolResponse(response);
    
    const parsed = this.client.parseToolResponse(response);
    TestHelpers.assertTruthy(parsed.success, 'Tool execution should succeed');
    TestHelpers.assertValidChezmoiResponse(parsed.data);
    TestHelpers.assertEqual(parsed.data.command, 'chezmoi status', 'Wrong command');
  }

  /**
   * Test tool with parameters
   */
  async testToolWithParameters() {
    await this.client.initialize();
    
    // Test chezmoi_cat_config with JSON format
    const response = await this.client.callTool('chezmoi_cat_config', { format: 'json' });
    TestHelpers.assertValidToolResponse(response);
    
    const parsed = this.client.parseToolResponse(response);
    TestHelpers.assertTruthy(parsed.success, 'Tool execution should succeed');
    TestHelpers.assertValidChezmoiResponse(parsed.data);
    TestHelpers.assertEqual(parsed.data.command, 'chezmoi cat-config --format json', 'Wrong command');
  }

  /**
   * Test invalid tool call
   */
  async testInvalidToolCall() {
    await this.client.initialize();
    
    const response = await this.client.callTool('non_existent_tool');
    TestHelpers.assertValidMCPResponse(response);
    TestHelpers.assertTruthy(response.error, 'Should return error for invalid tool');
    TestHelpers.assertEqual(response.error.code, -32601, 'Wrong error code');
  }

  /**
   * Test tool with invalid parameters
   */
  async testToolWithInvalidParameters() {
    await this.client.initialize();
    
    // Test chezmoi_cat_config with invalid format
    const response = await this.client.callTool('chezmoi_cat_config', { format: 'invalid' });
    TestHelpers.assertValidMCPResponse(response);
    TestHelpers.assertTruthy(response.error, 'Should return error for invalid parameters');
  }

  /**
   * Get all tests
   */
  getTests() {
    return [
      { name: 'Server Initialization', fn: () => this.testServerInitialization() },
      { name: 'Tool Listing', fn: () => this.testToolListing() },
      { name: 'Basic Tool Execution', fn: () => this.testBasicToolExecution() },
      { name: 'Tool with Parameters', fn: () => this.testToolWithParameters() },
      { name: 'Invalid Tool Call', fn: () => this.testInvalidToolCall() },
      { name: 'Tool with Invalid Parameters', fn: () => this.testToolWithInvalidParameters() }
    ];
  }
}

// Run tests if called directly
if (import.meta.url === `file://${process.argv[1]}`) {
  const testSuite = new BasicFunctionalityTests();
  
  try {
    await testSuite.setup();
    const results = await TestHelpers.runTestSuite('Basic Functionality Tests', testSuite.getTests());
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

export default BasicFunctionalityTests;