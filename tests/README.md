# Chezmoi MCP Server Test Suite

This directory contains comprehensive test suites for the Chezmoi MCP Server.

## Test Structure

```
tests/
├── unit/                    # Unit tests for individual components
│   └── executor.test.js     # Tests for CommandExecutor
├── integration/             # Integration tests for full functionality
│   ├── basic-functionality.test.js  # Basic MCP server functionality
│   ├── security-validation.test.js  # Security validation tests
│   ├── tool-execution.test.js       # Tool execution tests
│   └── error-handling.test.js       # Error handling tests
├── utils/                   # Test utilities
│   ├── test-client.js       # MCP test client
│   └── test-helpers.js      # Test helper functions
├── test-runner.js           # Main test runner
└── README.md               # This file
```

## Running Tests

### Run All Tests
```bash
# From the project root
node tests/test-runner.js
```

### Run Specific Test Suite
```bash
# Run unit tests only
node tests/test-runner.js suite unit

# Run basic functionality tests
node tests/test-runner.js suite basic

# Run security validation tests
node tests/test-runner.js suite security

# Run tool execution tests
node tests/test-runner.js suite tool

# Run error handling tests
node tests/test-runner.js suite error
```

### Run Individual Test Files
```bash
# Run specific test file directly
node tests/integration/basic-functionality.test.js
node tests/unit/executor.test.js
```

## Test Categories

### Unit Tests
- **Executor Tests**: Test the CommandExecutor class functionality
  - Argument validation
  - Security validation
  - Command execution
  - Error handling

### Integration Tests
- **Basic Functionality**: Test core MCP server functionality
  - Server initialization
  - Tool listing
  - Basic tool execution
  - Parameter handling

- **Security Validation**: Test security measures
  - Command injection protection
  - Path traversal protection
  - Input validation
  - Environment variable security

- **Tool Execution**: Test individual tool functionality
  - Tool parameter handling
  - Response formatting
  - Output parsing
  - Execution timing

- **Error Handling**: Test error scenarios
  - Invalid requests
  - Parameter validation errors
  - Command execution failures
  - Timeout handling

## Test Utilities

### MCPTestClient
A test client that communicates with the MCP server via stdio, providing:
- Server startup/shutdown
- JSON-RPC request/response handling
- Tool execution
- Response parsing

### TestHelpers
Common test assertions and utilities:
- Assertion functions
- MCP response validation
- Test runner functions
- Malicious input generators

## Test Requirements

- **Bun**: Used as the runtime and build tool
- **Chezmoi**: Must be installed and available in PATH
- **Built Project**: Tests require `bun run build` to be executed first

## Test Output

Tests provide detailed output including:
- Individual test results (✅ PASS / ❌ FAIL)
- Test suite summaries
- Overall pass/fail statistics
- Error messages for failed tests

## Writing New Tests

### Unit Tests
1. Create a new file in `tests/unit/`
2. Import `TestHelpers` from `../utils/test-helpers.js`
3. Create a test class with a `getTests()` method
4. Use `TestHelpers.assert*` functions for assertions

### Integration Tests
1. Create a new file in `tests/integration/`
2. Import `MCPTestClient` and `TestHelpers`
3. Create a test class with `setup()`, `teardown()`, and `getTests()` methods
4. Use the test client to interact with the MCP server

### Example Test
```javascript
import { TestHelpers } from '../utils/test-helpers.js';

export class MyTests {
  async testSomething() {
    const result = await someFunction();
    TestHelpers.assertTruthy(result.success, 'Function should succeed');
    TestHelpers.assertEqual(result.value, 'expected', 'Wrong value');
  }

  getTests() {
    return [
      { name: 'Test Something', fn: () => this.testSomething() }
    ];
  }
}
```

## CI/CD Integration

The test runner returns appropriate exit codes:
- `0`: All tests passed
- `1`: One or more tests failed

This makes it suitable for CI/CD pipelines:
```bash
# In CI/CD script
node tests/test-runner.js
if [ $? -ne 0 ]; then
  echo "Tests failed"
  exit 1
fi
```

## Troubleshooting

### Common Issues

1. **Build Required**: Run `bun run build` before running tests
2. **Chezmoi Not Found**: Ensure chezmoi is installed and in PATH
3. **Port Conflicts**: Each test starts its own server instance
4. **Timeout Issues**: Tests have built-in timeouts for server communication

### Debug Mode
For debugging, run individual test files directly to see more detailed output:
```bash
node tests/integration/basic-functionality.test.js
```

### Test Coverage
The test suite covers:
- ✅ Server initialization and shutdown
- ✅ Tool registration and listing
- ✅ Tool execution and parameter handling
- ✅ Security validation and input sanitization
- ✅ Error handling and edge cases
- ✅ Response formatting and parsing
- ✅ Concurrent request handling
- ✅ Timeout and resource management