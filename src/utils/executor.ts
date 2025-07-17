import { spawn } from 'child_process';
import { promisify } from 'util';
import type { CommandResult, ExecutionContext } from '../types/index.js';

export class CommandExecutor {
  private static readonly DEFAULT_TIMEOUT_MS = 30000;
  private static readonly CHEZMOI_COMMAND = 'chezmoi';

  /**
   * Sanitize environment variables to prevent injection
   */
  private static sanitizeEnvironment(env: Record<string, string>): Record<string, string> {
    const sanitized: Record<string, string> = {};
    
    for (const [key, value] of Object.entries(env)) {
      // Validate key format (alphanumeric and underscores only)
      if (!/^[A-Za-z_][A-Za-z0-9_]*$/.test(key)) {
        console.warn(`Skipping invalid environment variable key: ${key}`);
        continue;
      }
      
      // Prevent certain dangerous environment variables
      const dangerousKeys = [
        'PATH', 'LD_LIBRARY_PATH', 'DYLD_LIBRARY_PATH', 'LD_PRELOAD',
        'SHELL', 'IFS', 'HOME', 'PWD', 'OLDPWD'
      ];
      
      if (dangerousKeys.includes(key.toUpperCase())) {
        console.warn(`Skipping potentially dangerous environment variable: ${key}`);
        continue;
      }
      
      // Sanitize value (remove null bytes and control characters)
      const sanitizedValue = value.replace(/[\x00-\x1F\x7F]/g, '');
      
      // Limit value length to prevent buffer overflow
      if (sanitizedValue.length > 1024) {
        console.warn(`Truncating long environment variable: ${key}`);
        sanitized[key] = sanitizedValue.substring(0, 1024);
      } else {
        sanitized[key] = sanitizedValue;
      }
    }
    
    return sanitized;
  }

  /**
   * Execute a chezmoi command with proper error handling and timing
   */
  static async execute(
    args: string[],
    context: ExecutionContext = {}
  ): Promise<CommandResult> {
    const startTime = Date.now();
    const {
      working_directory = process.cwd(),
      timeout_ms = CommandExecutor.DEFAULT_TIMEOUT_MS,
      env = {}
    } = context;

    // Sanitize environment variables
    const sanitizedEnv = CommandExecutor.sanitizeEnvironment(env);

    return new Promise((resolve, reject) => {
      const child = spawn(CommandExecutor.CHEZMOI_COMMAND, args, {
        cwd: working_directory,
        env: { ...process.env, ...sanitizedEnv },
        stdio: ['pipe', 'pipe', 'pipe'],
        timeout: timeout_ms
      });

      let stdout = '';
      let stderr = '';
      let timedOut = false;
      let resolved = false;

      // Set up timeout handler
      const timeoutHandler = setTimeout(() => {
        if (resolved) return;
        
        timedOut = true;
        child.kill('SIGTERM');
        
        // Force kill after additional grace period
        setTimeout(() => {
          if (!child.killed && !resolved) {
            child.kill('SIGKILL');
          }
        }, 5000);
      }, timeout_ms);

      // Collect stdout
      child.stdout?.on('data', (data) => {
        stdout += data.toString();
      });

      // Collect stderr
      child.stderr?.on('data', (data) => {
        stderr += data.toString();
      });

      // Handle process completion
      child.on('close', (code) => {
        if (resolved) return;
        resolved = true;
        clearTimeout(timeoutHandler);
        const execution_time_ms = Date.now() - startTime;
        
        if (timedOut) {
          resolve({
            success: false,
            exit_code: -1,
            stdout,
            stderr: stderr + `\nCommand timed out after ${timeout_ms}ms`,
            execution_time_ms
          });
        } else {
          resolve({
            success: code === 0,
            exit_code: code ?? -1,
            stdout,
            stderr,
            execution_time_ms
          });
        }
      });

      // Handle process errors
      child.on('error', (error) => {
        if (resolved) return;
        resolved = true;
        clearTimeout(timeoutHandler);
        const execution_time_ms = Date.now() - startTime;
        
        resolve({
          success: false,
          exit_code: -1,
          stdout,
          stderr: stderr + `\nProcess error: ${error.message}`,
          execution_time_ms
        });
      });
    });
  }

  /**
   * Check if chezmoi is available in the system
   */
  static async isChezmoiAvailable(): Promise<boolean> {
    try {
      const result = await CommandExecutor.execute(['--version'], {
        timeout_ms: 5000
      });
      return result.success;
    } catch {
      return false;
    }
  }

  /**
   * Get chezmoi version information
   */
  static async getVersion(): Promise<string | null> {
    try {
      const result = await CommandExecutor.execute(['--version'], {
        timeout_ms: 5000
      });
      
      if (result.success) {
        return result.stdout.trim();
      }
      return null;
    } catch {
      return null;
    }
  }

  /**
   * Validate command arguments for safety
   */
  static validateArgs(args: string[]): { valid: boolean; error?: string } {
    if (!Array.isArray(args)) {
      return { valid: false, error: 'Arguments must be an array' };
    }

    if (args.length === 0) {
      return { valid: false, error: 'At least one argument is required' };
    }

    // Check for potentially dangerous arguments
    const dangerousPatterns = [
      /[|&;$`]/,      // Shell metacharacters
      /\.\.[/\\]/,    // Path traversal attempts
      /^\/etc\//,     // System directories
      /^\/root\//,    // Root directory
      /^\/proc\//,    // System proc directory
      /^\/sys\//,     // System sys directory
      /^\/dev\//,     // Device directory
    ];

    // Check for dangerous config paths (only block suspicious ones)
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

    // Additional dangerous strings
    const dangerousStrings = [
      '$(', '`', '${', 
      '\n', '\r',      // Newlines could break command parsing
      '\0',            // Null bytes
    ];

    for (const arg of args) {
      if (typeof arg !== 'string') {
        return { valid: false, error: 'All arguments must be strings' };
      }
      
      // Check for dangerous patterns
      for (const pattern of dangerousPatterns) {
        if (pattern.test(arg)) {
          return { valid: false, error: `Potentially dangerous argument: ${arg}` };
        }
      }

      // Check for dangerous config patterns
      for (const pattern of dangerousConfigPatterns) {
        if (pattern.test(arg)) {
          return { valid: false, error: `Potentially dangerous configuration argument: ${arg}` };
        }
      }

      // Check for dangerous strings
      for (const dangerousStr of dangerousStrings) {
        if (arg.includes(dangerousStr)) {
          return { valid: false, error: `Potentially dangerous argument contains: ${dangerousStr}` };
        }
      }

      // Check for excessively long arguments that might cause buffer overflows
      if (arg.length > 4096) {
        return { valid: false, error: `Argument too long: ${arg.length} characters` };
      }
    }

    return { valid: true };
  }
}