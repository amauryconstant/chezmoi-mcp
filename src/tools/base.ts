import { CommandExecutor } from '../utils/executor.js';
import { ResponseFormatter } from '../utils/response.js';
import { SchemaValidator } from '../utils/schema-validator.js';
import { SchemaCompiler } from '../utils/schema-compiler.js';
import type { ChezmoiResponse, ExecutionContext, ToolHandler, JsonSchemaProperty } from '../types/index.js';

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
   * Validate parameters using compiled JSON schema
   */
  protected validateParameters(toolName: string, args: any, compiledSchema: any): { valid: boolean; error?: string } {
    const validation = SchemaValidator.validateWithCompiledSchema(compiledSchema, args);
    
    if (validation.valid) {
      return { valid: true };
    }
    
    // Return the first error for backward compatibility
    const error = validation.errors?.[0] || 'Validation failed';
    return { valid: false, error };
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
   * Create a tool handler with compiled JSON schema validation
   */
  protected createToolHandler(
    name: string,
    description: string,
    schema: Record<string, any>,
    handler: (args: any, context?: ExecutionContext) => Promise<ChezmoiResponse>
  ): ToolHandler {
    // Clean schema properties by removing the 'required' field from individual properties
    const cleanProperties: Record<string, JsonSchemaProperty> = {};
    for (const [key, config] of Object.entries(schema)) {
      const { required, ...cleanConfig } = config;
      cleanProperties[key] = cleanConfig as JsonSchemaProperty;
    }

    // Build required array from properties that had required: true
    const requiredFields = Object.entries(schema)
      .filter(([_, config]) => config.required === true)
      .map(([key]) => key);

    const inputSchema = {
      $schema: 'https://json-schema.org/draft/2020-12/schema',
      type: 'object' as const,
      properties: cleanProperties,
      ...(requiredFields.length > 0 && { required: requiredFields }),
      additionalProperties: false
    };

    // Validate schema structure and compile it
    const validation = SchemaCompiler.validateSchemaStructure(inputSchema);
    if (!validation.valid) {
      throw new Error(`Invalid schema for tool '${name}': ${validation.error}`);
    }

    // Compile schema for runtime validation
    const compiledSchema = SchemaCompiler.compileToolSchema(name, inputSchema);

    return {
      name,
      description,
      inputSchema,
      handler: async (args: any, context?: ExecutionContext) => {
        // Validate parameters using compiled schema
        const validation = this.validateParameters(name, args, compiledSchema);
        if (!validation.valid) {
          // Convert tool name to command name for error reporting
          const commandName = name.replace('chezmoi_', 'chezmoi ');
          return this.createErrorResponse(commandName, validation.error!, context?.working_directory);
        }
        
        // Call the original handler
        return handler(args, context);
      }
    };
  }
}