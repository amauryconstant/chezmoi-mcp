#!/usr/bin/env node

import { TestHelpers } from './utils/test-helpers.js';
import BasicFunctionalityTests from './integration/basic-functionality.test.js';
import SecurityValidationTests from './integration/security-validation.test.js';
import ToolExecutionTests from './integration/tool-execution.test.js';
import ErrorHandlingTests from './integration/error-handling.test.js';
import ExecutorTests from './unit/executor.test.js';

/**
 * Main test runner
 */
class TestRunner {
  constructor() {
    this.results = {
      passed: 0,
      failed: 0,
      total: 0,
      suites: []
    };
  }

  /**
   * Run all test suites
   */
  async runAllTests() {
    console.log('🧪 Starting Chezmoi MCP Server Test Suite');
    console.log('=' .repeat(50));

    // Build the project first
    await this.buildProject();

    // Run unit tests (no server required)
    await this.runUnitTests();

    // Run integration tests (require server)
    await this.runIntegrationTests();

    // Print summary
    this.printSummary();

    // Exit with appropriate code
    process.exit(this.results.failed > 0 ? 1 : 0);
  }

  /**
   * Build the project before running tests
   */
  async buildProject() {
    console.log('\n📦 Building project...');
    
    const { spawn } = await import('child_process');
    const { setTimeout } = await import('timers/promises');
    
    return new Promise((resolve, reject) => {
      const build = spawn('bun', ['run', 'build'], {
        stdio: 'inherit',
        cwd: process.cwd()
      });

      build.on('close', (code) => {
        if (code === 0) {
          console.log('✅ Build successful');
          resolve();
        } else {
          console.error('❌ Build failed');
          reject(new Error(`Build failed with code ${code}`));
        }
      });

      build.on('error', (error) => {
        console.error('❌ Build error:', error);
        reject(error);
      });
    });
  }

  /**
   * Run unit tests
   */
  async runUnitTests() {
    console.log('\n🔧 Running Unit Tests');
    console.log('-'.repeat(30));

    const executorTests = new ExecutorTests();
    const result = await TestHelpers.runTestSuite('Executor Unit Tests', executorTests.getTests());
    
    this.results.passed += result.passed;
    this.results.failed += result.failed;
    this.results.total += result.total;
    this.results.suites.push({ name: 'Unit Tests', ...result });
  }

  /**
   * Run integration tests
   */
  async runIntegrationTests() {
    console.log('\n🔗 Running Integration Tests');
    console.log('-'.repeat(30));

    const testSuites = [
      { name: 'Basic Functionality', class: BasicFunctionalityTests },
      { name: 'Security Validation', class: SecurityValidationTests },
      { name: 'Tool Execution', class: ToolExecutionTests },
      { name: 'Error Handling', class: ErrorHandlingTests }
    ];

    for (const suite of testSuites) {
      const testInstance = new suite.class();
      
      try {
        await testInstance.setup();
        const result = await TestHelpers.runTestSuite(suite.name, testInstance.getTests());
        await testInstance.teardown();
        
        this.results.passed += result.passed;
        this.results.failed += result.failed;
        this.results.total += result.total;
        this.results.suites.push({ name: suite.name, ...result });
      } catch (error) {
        console.error(`❌ ${suite.name} setup failed:`, error.message);
        await testInstance.teardown();
        
        this.results.failed += 1;
        this.results.total += 1;
        this.results.suites.push({ 
          name: suite.name, 
          passed: 0, 
          failed: 1, 
          total: 1,
          error: error.message
        });
      }
    }
  }

  /**
   * Print test summary
   */
  printSummary() {
    console.log('\n📊 Test Summary');
    console.log('=' .repeat(50));
    
    for (const suite of this.results.suites) {
      const status = suite.failed === 0 ? '✅' : '❌';
      const percentage = suite.total > 0 ? ((suite.passed / suite.total) * 100).toFixed(1) : '0.0';
      
      console.log(`${status} ${suite.name}: ${suite.passed}/${suite.total} (${percentage}%)`);
      
      if (suite.error) {
        console.log(`  Error: ${suite.error}`);
      }
    }
    
    console.log('-'.repeat(50));
    
    const overallPercentage = this.results.total > 0 ? 
      ((this.results.passed / this.results.total) * 100).toFixed(1) : '0.0';
    
    console.log(`Overall: ${this.results.passed}/${this.results.total} (${overallPercentage}%)`);
    
    if (this.results.failed === 0) {
      console.log('\n🎉 All tests passed!');
    } else {
      console.log(`\n⚠️  ${this.results.failed} test(s) failed`);
    }
  }

  /**
   * Run specific test suite
   */
  async runSuite(suiteName) {
    console.log(`🧪 Running ${suiteName} Test Suite`);
    console.log('=' .repeat(50));

    await this.buildProject();

    let testInstance;
    let needsSetup = false;

    switch (suiteName.toLowerCase()) {
      case 'unit':
      case 'executor':
        testInstance = new ExecutorTests();
        break;
      case 'basic':
      case 'basic-functionality':
        testInstance = new BasicFunctionalityTests();
        needsSetup = true;
        break;
      case 'security':
      case 'security-validation':
        testInstance = new SecurityValidationTests();
        needsSetup = true;
        break;
      case 'tool':
      case 'tool-execution':
        testInstance = new ToolExecutionTests();
        needsSetup = true;
        break;
      case 'error':
      case 'error-handling':
        testInstance = new ErrorHandlingTests();
        needsSetup = true;
        break;
      default:
        console.error(`❌ Unknown test suite: ${suiteName}`);
        console.log('Available suites: unit, basic, security, tool, error');
        process.exit(1);
    }

    try {
      if (needsSetup) {
        await testInstance.setup();
      }
      
      const result = await TestHelpers.runTestSuite(suiteName, testInstance.getTests());
      
      if (needsSetup) {
        await testInstance.teardown();
      }
      
      process.exit(result.failed > 0 ? 1 : 0);
    } catch (error) {
      console.error('Test setup failed:', error);
      if (needsSetup) {
        await testInstance.teardown();
      }
      process.exit(1);
    }
  }
}

// Command line interface
const args = process.argv.slice(2);
const runner = new TestRunner();

if (args.length === 0) {
  // Run all tests
  runner.runAllTests().catch(console.error);
} else if (args[0] === 'suite' && args[1]) {
  // Run specific suite
  runner.runSuite(args[1]).catch(console.error);
} else {
  console.log('Usage:');
  console.log('  node test-runner.js              # Run all tests');
  console.log('  node test-runner.js suite <name> # Run specific suite');
  console.log('');
  console.log('Available suites: unit, basic, security, tool, error');
  process.exit(1);
}