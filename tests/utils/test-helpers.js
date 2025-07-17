/**
 * Test helper utilities
 */

export class TestHelpers {
  /**
   * Assert that a condition is true
   */
  static assert(condition, message) {
    if (!condition) {
      throw new Error(`Assertion failed: ${message}`);
    }
  }

  /**
   * Assert that two values are equal
   */
  static assertEqual(actual, expected, message) {
    if (actual !== expected) {
      throw new Error(`${message}: Expected ${expected}, got ${actual}`);
    }
  }

  /**
   * Assert that a value is truthy
   */
  static assertTruthy(value, message) {
    if (!value) {
      throw new Error(`${message}: Expected truthy value, got ${value}`);
    }
  }

  /**
   * Assert that a value is falsy
   */
  static assertFalsy(value, message) {
    if (value) {
      throw new Error(`${message}: Expected falsy value, got ${value}`);
    }
  }

  /**
   * Assert that an array contains a specific value
   */
  static assertContains(array, value, message) {
    if (!Array.isArray(array) || !array.includes(value)) {
      throw new Error(`${message}: Array does not contain ${value}`);
    }
  }

  /**
   * Assert that an object has a specific property
   */
  static assertHasProperty(obj, prop, message) {
    if (!obj || !obj.hasOwnProperty(prop)) {
      throw new Error(`${message}: Object does not have property ${prop}`);
    }
  }

  /**
   * Assert that a function throws an error
   */
  static async assertThrows(fn, message) {
    try {
      await fn();
      throw new Error(`${message}: Expected function to throw, but it didn't`);
    } catch (error) {
      // Expected behavior
    }
  }

  /**
   * Assert that a response has the expected MCP structure
   */
  static assertValidMCPResponse(response, message = 'Invalid MCP response') {
    this.assertHasProperty(response, 'jsonrpc', `${message}: Missing jsonrpc`);
    this.assertEqual(response.jsonrpc, '2.0', `${message}: Invalid jsonrpc version`);
    this.assertHasProperty(response, 'id', `${message}: Missing id`);
    
    if (response.error) {
      this.assertHasProperty(response.error, 'code', `${message}: Error missing code`);
      this.assertHasProperty(response.error, 'message', `${message}: Error missing message`);
    } else {
      this.assertHasProperty(response, 'result', `${message}: Missing result`);
    }
  }

  /**
   * Assert that a tool response has the expected structure
   */
  static assertValidToolResponse(response, message = 'Invalid tool response') {
    this.assertValidMCPResponse(response, message);
    
    if (!response.error) {
      this.assertHasProperty(response.result, 'content', `${message}: Missing content`);
      this.assert(Array.isArray(response.result.content), `${message}: Content is not an array`);
      this.assert(response.result.content.length > 0, `${message}: Content is empty`);
      
      const firstContent = response.result.content[0];
      this.assertHasProperty(firstContent, 'type', `${message}: Content missing type`);
      this.assertHasProperty(firstContent, 'text', `${message}: Content missing text`);
      this.assertEqual(firstContent.type, 'text', `${message}: Content type is not text`);
    }
  }

  /**
   * Assert that a chezmoi response has the expected structure
   */
  static assertValidChezmoiResponse(response, message = 'Invalid chezmoi response') {
    this.assertHasProperty(response, 'command', `${message}: Missing command`);
    this.assertHasProperty(response, 'exit_code', `${message}: Missing exit_code`);
    this.assertHasProperty(response, 'working_directory', `${message}: Missing working_directory`);
    this.assertHasProperty(response, 'stdout', `${message}: Missing stdout`);
    this.assertHasProperty(response, 'stderr', `${message}: Missing stderr`);
    this.assertHasProperty(response, 'execution_time_ms', `${message}: Missing execution_time_ms`);
  }

  /**
   * Run a test with proper error handling
   */
  static async runTest(testName, testFn) {
    try {
      console.log(`\n→ Running: ${testName}`);
      await testFn();
      console.log(`  ✅ PASS: ${testName}`);
      return { name: testName, passed: true, error: null };
    } catch (error) {
      console.log(`  ❌ FAIL: ${testName}`);
      console.log(`    Error: ${error.message}`);
      return { name: testName, passed: false, error: error.message };
    }
  }

  /**
   * Run a test suite
   */
  static async runTestSuite(suiteName, tests) {
    console.log(`\n=== ${suiteName} ===`);
    const results = [];
    
    for (const test of tests) {
      const result = await this.runTest(test.name, test.fn);
      results.push(result);
    }
    
    const passed = results.filter(r => r.passed).length;
    const failed = results.filter(r => !r.passed).length;
    
    console.log(`\n📊 ${suiteName} Results: ${passed}/${results.length} passed, ${failed} failed`);
    
    if (failed > 0) {
      console.log('Failed tests:');
      results.filter(r => !r.passed).forEach(r => {
        console.log(`  - ${r.name}: ${r.error}`);
      });
    }
    
    return { passed, failed, total: results.length, results };
  }

  /**
   * Generate test data for malicious inputs
   */
  static getMaliciousInputs() {
    return [
      'status; rm -rf /',
      'status | cat /etc/passwd',
      'status && echo "hacked"',
      'status `whoami`',
      'status $(whoami)',
      'status ${whoami}',
      'status\nrm -rf /',
      'status\0whoami',
      '../../../etc/passwd',
      '/etc/passwd',
      '/root/.ssh/id_rsa',
      '/proc/version',
      '/sys/kernel/version',
      '/dev/null',
      'status --config=/etc/passwd',
      'status --source=/tmp/malicious',
      'status --destination=/tmp/malicious',
      'a'.repeat(5000) // Very long string
    ];
  }
}

export default TestHelpers;