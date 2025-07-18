import { describe, test, expect } from 'bun:test';

/**
 * Unit tests for core validation functionality
 */
describe('Executor Unit Tests', () => {
  /**
   * Helper method to check for dangerous patterns
   */
  function containsDangerousPatterns(input) {
    const dangerousPatterns = [
      /[|&;$`]/,      // Shell metacharacters
      /\.\.[/\\]/,    // Path traversal attempts
      /^\/etc\//,     // System directories
      /^\/root\//,    // Root directory
      /^\/proc\//,    // System proc directory
      /^\/sys\//,     // System sys directory
      /^\/dev\//,     // Device directory
    ];

    return dangerousPatterns.some(pattern => pattern.test(input));
  }

  /**
   * Helper method to check for dangerous config patterns
   */
  function containsDangerousConfigPatterns(input) {
    const dangerousConfigPatterns = [
      /^--?config=.*\.\.[/\\]/,  // Config with path traversal
      /^--?config=\/etc\//,      // System config directories
      /^--?config=\/root\//,     // Root directory
      /^--?config=\/home\/[^/]*\/\.ssh\//,  // SSH directories
      /^--?source=.*\.\.[/\\]/,  // Source with path traversal
      /^--?source=\/etc\//,      // System directories
      /^--?destination=.*\.\.[/\\]/,  // Destination with path traversal
      /^--?destination=\/etc\//,  // System directories
    ];

    return dangerousConfigPatterns.some(pattern => pattern.test(input));
  }

  /**
   * Helper method to check for null bytes
   */
  function containsNullBytes(input) {
    const dangerousStrings = [
      '$(', '`', '${', 
      '\n', '\r',      // Newlines could break command parsing
      '\0',            // Null bytes
    ];

    return dangerousStrings.some(str => input.includes(str));
  }

  /**
   * Helper method to check length
   */
  function isValidLength(input) {
    return input.length <= 4096;
  }

  test('should handle basic validation', () => {
    // This is a basic test that the test framework itself works
    expect(true).toBeTruthy();
    expect(1 + 1).toBe(2);
    expect({ test: 'value' }).toHaveProperty('test');
  });

  test('should validate string patterns correctly', () => {
    const testStrings = [
      { input: 'normal', dangerous: false },
      { input: 'status; rm -rf /', dangerous: true },
      { input: 'status | cat /etc/passwd', dangerous: true },
      { input: 'status && echo "hacked"', dangerous: true },
      { input: 'status `whoami`', dangerous: true },
      { input: 'status $(whoami)', dangerous: true },
      { input: 'status ${whoami}', dangerous: true },
      { input: '../../../etc/passwd', dangerous: true },
      { input: '/etc/passwd', dangerous: true },
      { input: '/root/.ssh/id_rsa', dangerous: true },
    ];

    for (const testCase of testStrings) {
      const containsDangerousChars = containsDangerousPatterns(testCase.input);
      expect(containsDangerousChars).toBe(testCase.dangerous);
    }
  });

  test('should validate argument length correctly', () => {
    const normalString = 'normal';
    const longString = 'a'.repeat(5000);
    
    expect(normalString.length).toBeLessThan(4096);
    expect(longString.length).toBeGreaterThan(4096);
    
    expect(isValidLength(normalString)).toBeTruthy();
    expect(isValidLength(longString)).toBeFalsy();
  });

  test('should validate configuration path patterns', () => {
    const configPatterns = [
      { input: '--config=/etc/passwd', dangerous: true },
      { input: '--config=../../../etc/passwd', dangerous: true },
      { input: '--config=/root/.ssh/id_rsa', dangerous: true },
      { input: '--source=/etc/passwd', dangerous: true },
      { input: '--destination=/etc/passwd', dangerous: true },
      { input: '--config=/home/user/.config/chezmoi', dangerous: false }
    ];

    for (const testCase of configPatterns) {
      const isDangerous = containsDangerousConfigPatterns(testCase.input);
      expect(isDangerous).toBe(testCase.dangerous);
    }
  });

  test('should detect null bytes and control characters', () => {
    const nullByteInputs = [
      'status\0whoami',
      'normal\0rm -rf /',
      'config\0/etc/passwd',
      'status\nrm -rf /',
      'status\rmalicious'
    ];

    for (const input of nullByteInputs) {
      const hasNullBytes = containsNullBytes(input);
      expect(hasNullBytes).toBeTruthy();
    }

    // Test normal input
    const normalInput = 'normal status';
    expect(containsNullBytes(normalInput)).toBeFalsy();
  });
});