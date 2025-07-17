import { CommandExecutor } from '../utils/executor.js';
import { ResponseFormatter } from '../utils/response.js';
import { ParameterValidator } from '../utils/validation.js';
import type { ChezmoiResponse, ExecutionContext, ToolHandler } from '../types/index.js';

export abstract class BaseTool {
  /**
   * Execute a chezmoi command with validation and error handling
   */
  protected async executeCommand(
    args: string[],
    context?: ExecutionContext
  ): Promise<ChezmoiResponse> {
    const workingDir = context?.working_directory || process.cwd();
    const command = `chezmoi ${args.join(' ')}`;

    try {
      // Validate command arguments
      const validation = CommandExecutor.validateArgs(args);
      if (!validation.valid) {
        return ResponseFormatter.createErrorResponse(command, validation.error!, workingDir);
      }

      // Execute the command
      const result = await CommandExecutor.execute(args, context);
      
      // Format response
      return ResponseFormatter.formatResponse(command, result, workingDir);
    } catch (error) {
      return ResponseFormatter.createExecutionErrorResponse(
        command,
        error instanceof Error ? error : new Error(String(error)),
        workingDir
      );
    }
  }

  /**
   * Execute a chezmoi command with output parsing
   */
  protected async executeCommandWithParsing<T>(
    args: string[],
    parser: (output: string) => T | null,
    context?: ExecutionContext
  ): Promise<ChezmoiResponse> {
    const response = await this.executeCommand(args, context);
    
    // Only parse if command was successful
    if (response.exit_code === 0 && response.stdout) {
      try {
        const parsed = parser(response.stdout);
        if (parsed !== null) {
          response.parsed_output = parsed;
        }
      } catch (error) {
        // Parsing failed, but keep the raw output
        console.error(`Parse error for command ${response.command}:`, error);
      }
    }
    
    return response;
  }

  /**
   * Validate required parameters
   */
  protected validateParameters(args: any, schema: Record<string, any>): { valid: boolean; error?: string } {
    for (const [key, config] of Object.entries(schema)) {
      const value = args[key];
      const isRequired = config.required === true;
      
      if (isRequired && (value === undefined || value === null)) {
        return { valid: false, error: `Missing required parameter: ${key}` };
      }

      if (value !== undefined) {
        const validation = this.validateParameter(key, value, config);
        if (!validation.valid) {
          return validation;
        }
      }
    }

    return { valid: true };
  }

  /**
   * Validate a single parameter
   */
  private validateParameter(key: string, value: any, config: any): { valid: boolean; error?: string } {
    switch (config.type) {
      case 'string':
        return ParameterValidator.validateString(value, {
          allowEmpty: config.allowEmpty,
          allowUndefined: false,
          enum: config.enum,
          minLength: config.minLength,
          maxLength: config.maxLength
        });
      
      case 'boolean':
        return ParameterValidator.validateBoolean(value, false);
      
      case 'number':
        return ParameterValidator.validateNumber(value, {
          allowUndefined: false,
          min: config.min,
          max: config.max,
          integer: config.integer
        });
      
      case 'array':
        if (config.items?.type === 'string') {
          return ParameterValidator.validateStringArray(value, {
            allowEmpty: config.allowEmpty,
            allowUndefined: false,
            enum: config.items.enum
          });
        }
        break;
      
      case 'object':
        return ParameterValidator.validateObject(value, {
          allowUndefined: false,
          allowEmpty: config.allowEmpty
        });
      
      default:
        return { valid: true };
    }

    return { valid: true };
  }

  /**
   * Build command arguments from parameters
   */
  protected buildArgs(baseArgs: string[], params: any, mapping: Record<string, string | ((value: any) => string[])>): string[] {
    const args = [...baseArgs];

    for (const [param, flag] of Object.entries(mapping)) {
      const value = params[param];
      if (value === undefined) continue;

      if (typeof flag === 'function') {
        const additionalArgs = flag(value);
        // Validate each additional argument
        for (const arg of additionalArgs) {
          const validation = CommandExecutor.validateArgs([arg]);
          if (!validation.valid) {
            throw new Error(`Invalid argument generated from ${param}: ${validation.error}`);
          }
        }
        args.push(...additionalArgs);
      } else if (typeof value === 'boolean') {
        if (value) {
          args.push(flag);
        }
      } else if (Array.isArray(value)) {
        for (const item of value) {
          const itemStr = String(item);
          const validation = CommandExecutor.validateArgs([itemStr]);
          if (!validation.valid) {
            throw new Error(`Invalid array item in ${param}: ${validation.error}`);
          }
          args.push(flag, itemStr);
        }
      } else {
        const valueStr = String(value);
        const validation = CommandExecutor.validateArgs([valueStr]);
        if (!validation.valid) {
          throw new Error(`Invalid value for ${param}: ${validation.error}`);
        }
        args.push(flag, valueStr);
      }
    }

    return args;
  }

  /**
   * Get common parameter schema
   */
  protected getCommonSchema() {
    return {
      exclude: {
        type: 'array',
        items: { type: 'string' },
        description: 'Exclude specific target state entry types'
      },
      include: {
        type: 'array',
        items: { type: 'string' },
        description: 'Include specific target state entry types'
      },
      init: {
        type: 'boolean',
        description: 'Regenerate config file before computing target state'
      },
      parent_dirs: {
        type: 'boolean',
        description: 'Execute on target and parent directories'
      },
      recursive: {
        type: 'boolean',
        description: 'Recurse into subdirectories'
      }
    };
  }

  /**
   * Get common parameter flag mapping
   */
  protected getCommonMapping() {
    return {
      exclude: '--exclude',
      include: '--include',
      init: '--init',
      parent_dirs: '--parent-dirs',
      recursive: '--recursive'
    };
  }

  /**
   * Create an error response for validation failures
   */
  protected createErrorResponse(command: string, error: string, workingDirectory?: string) {
    return ResponseFormatter.createErrorResponse(command, error, workingDirectory || process.cwd());
  }

  /**
   * Create a tool handler
   */
  protected createToolHandler(
    name: string,
    description: string,
    schema: Record<string, any>,
    handler: (args: any, context?: ExecutionContext) => Promise<ChezmoiResponse>
  ): ToolHandler {
    return {
      name,
      description,
      inputSchema: {
        type: 'object',
        properties: schema,
        required: Object.entries(schema)
          .filter(([_, config]) => config.required === true)
          .map(([key]) => key)
      },
      handler
    };
  }
}