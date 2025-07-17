import { spawn } from 'child_process';
import { promisify } from 'util';
import type { CommandResult, ExecutionContext } from '../types/index.js';

export class CommandExecutor {
  private static readonly DEFAULT_TIMEOUT_MS = 30000;
  private static readonly CHEZMOI_COMMAND = 'chezmoi';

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

    return new Promise((resolve, reject) => {
      const child = spawn(CommandExecutor.CHEZMOI_COMMAND, args, {
        cwd: working_directory,
        env: { ...process.env, ...env },
        stdio: ['pipe', 'pipe', 'pipe'],
        timeout: timeout_ms
      });

      let stdout = '';
      let stderr = '';
      let timedOut = false;

      // Set up timeout handler
      const timeoutHandler = setTimeout(() => {
        timedOut = true;
        child.kill('SIGTERM');
        
        // Force kill after additional grace period
        setTimeout(() => {
          if (!child.killed) {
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
      /^--?config=/,  // Prevent config file manipulation
      /^--?source=/,  // Prevent source directory manipulation
      /^--?destination=/,  // Prevent destination directory manipulation
    ];

    for (const arg of args) {
      if (typeof arg !== 'string') {
        return { valid: false, error: 'All arguments must be strings' };
      }
      
      for (const pattern of dangerousPatterns) {
        if (pattern.test(arg)) {
          return { valid: false, error: `Potentially dangerous argument: ${arg}` };
        }
      }
    }

    return { valid: true };
  }
}