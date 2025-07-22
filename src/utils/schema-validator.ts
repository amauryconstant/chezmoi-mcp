import { SchemaCompiler } from './schema-compiler.js';
import type { ToolInputSchema } from '../types/index.js';

/**
 * Schema validation utility using json-schema-library
 * Provides enhanced error handling and validation capabilities
 */
export class SchemaValidator {
  
  /**
   * Validate data against a tool schema
   */
  static validateToolParameters(
    toolName: string, 
    data: any, 
    schema: ToolInputSchema
  ): { valid: boolean; errors?: string[]; details?: any[] } {
    try {
      const compiledSchema = SchemaCompiler.compileToolSchema(toolName, schema);
      const validationResult = compiledSchema.validate(data);
      
      if (validationResult.valid) {
        return { valid: true };
      }
      
      // Extract error messages and details
      const errors = validationResult.errors?.map((error: any) => 
        this.formatValidationError(error)
      ) || ['Unknown validation error'];
      
      const details = validationResult.errors || [];
      
      return { valid: false, errors, details };
    } catch (error) {
      return { 
        valid: false, 
        errors: [`Schema validation failed: ${error instanceof Error ? error.message : String(error)}`]
      };
    }
  }

  /**
   * Validate data against a compiled schema
   */
  static validateWithCompiledSchema(compiledSchema: any, data: any): {
    valid: boolean;
    errors?: string[];
    details?: any[];
  } {
    try {
      const validationResult = compiledSchema.validate(data);
      
      if (validationResult.valid) {
        return { valid: true };
      }
      
      const errors = validationResult.errors?.map((error: any) => 
        this.formatValidationError(error)
      ) || ['Unknown validation error'];
      
      const details = validationResult.errors || [];
      
      return { valid: false, errors, details };
    } catch (error) {
      return { 
        valid: false, 
        errors: [`Validation failed: ${error instanceof Error ? error.message : String(error)}`]
      };
    }
  }

  /**
   * Check if required parameters are present
   */
  static validateRequiredParameters(data: any, required: string[] = []): {
    valid: boolean;
    missingParameters?: string[];
  } {
    if (!required || required.length === 0) {
      return { valid: true };
    }

    const missingParameters = required.filter(param => 
      data[param] === undefined || data[param] === null
    );

    if (missingParameters.length === 0) {
      return { valid: true };
    }

    return { valid: false, missingParameters };
  }

  /**
   * Format validation error for better readability
   */
  private static formatValidationError(error: any): string {
    if (!error) return 'Unknown validation error';
    
    const pointer = error.data?.pointer || error.pointer || '';
    const message = error.message || error.description || 'Validation failed';
    const value = error.data?.value !== undefined ? error.data.value : error.value;
    
    if (pointer) {
      const fieldPath = pointer.replace(/^#\//, '').replace(/\//g, '.');
      if (value !== undefined) {
        return `Parameter '${fieldPath}': ${message} (got: ${JSON.stringify(value)})`;
      }
      return `Parameter '${fieldPath}': ${message}`;
    }
    
    if (value !== undefined) {
      return `${message} (got: ${JSON.stringify(value)})`;
    }
    
    return message;
  }

  /**
   * Validate file path existence and permissions (utility method)
   */
  static async validateFilePath(path: string, options: {
    mustExist?: boolean;
    mustBeFile?: boolean;
    mustBeDirectory?: boolean;
    mustBeReadable?: boolean;
    mustBeWritable?: boolean;
  } = {}): Promise<{ valid: boolean; error?: string }> {
    if (!path || typeof path !== 'string') {
      return { valid: false, error: 'Path must be a non-empty string' };
    }

    try {
      const fs = await import('fs');
      const { access, stat } = fs.promises;
      const { constants } = fs;

      // Check existence if required
      if (options.mustExist) {
        try {
          await access(path, constants.F_OK);
        } catch {
          return { valid: false, error: `Path does not exist: ${path}` };
        }

        // Check type constraints
        const stats = await stat(path);
        if (options.mustBeFile && !stats.isFile()) {
          return { valid: false, error: `Path is not a file: ${path}` };
        }
        if (options.mustBeDirectory && !stats.isDirectory()) {
          return { valid: false, error: `Path is not a directory: ${path}` };
        }

        // Check permissions
        if (options.mustBeReadable) {
          try {
            await access(path, constants.R_OK);
          } catch {
            return { valid: false, error: `Path is not readable: ${path}` };
          }
        }

        if (options.mustBeWritable) {
          try {
            await access(path, constants.W_OK);
          } catch {
            return { valid: false, error: `Path is not writable: ${path}` };
          }
        }
      }

      return { valid: true };
    } catch (error) {
      return { 
        valid: false, 
        error: `File path validation failed: ${error instanceof Error ? error.message : String(error)}`
      };
    }
  }

  /**
   * Create a validation schema for common chezmoi entry types
   */
  static createEntryTypeSchema(): any {
    const entryTypeSchema = {
      $schema: 'https://json-schema.org/draft/2020-12/schema',
      type: 'array',
      items: {
        type: 'string',
        enum: ['dirs', 'files', 'remove', 'scripts', 'symlinks', 'templates']
      },
      uniqueItems: true,
      description: 'Array of valid chezmoi entry types'
    };

    return SchemaCompiler.compileJsonSchema(entryTypeSchema, 'chezmoi-entry-types');
  }
}