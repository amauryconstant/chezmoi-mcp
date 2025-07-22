import { compileSchema, JsonSchema } from 'json-schema-library';
import type { ToolInputSchema } from '../types/index.js';

/**
 * Schema compiler utility for json-schema-library integration
 * Handles schema compilation, caching, and validation
 */
export class SchemaCompiler {
  private static schemaCache = new Map<string, any>();

  /**
   * Compile a tool input schema for validation
   */
  static compileToolSchema(name: string, schema: ToolInputSchema): any {
    const cacheKey = `tool:${name}`;
    
    if (this.schemaCache.has(cacheKey)) {
      return this.schemaCache.get(cacheKey);
    }

    try {
      const compiledSchema = compileSchema(schema as JsonSchema);
      this.schemaCache.set(cacheKey, compiledSchema);
      return compiledSchema;
    } catch (error) {
      throw new Error(`Failed to compile schema for tool '${name}': ${error instanceof Error ? error.message : String(error)}`);
    }
  }

  /**
   * Compile a standalone JSON schema
   */
  static compileJsonSchema(schema: JsonSchema, cacheKey?: string): any {
    if (cacheKey && this.schemaCache.has(cacheKey)) {
      return this.schemaCache.get(cacheKey);
    }

    try {
      const compiledSchema = compileSchema(schema);
      
      if (cacheKey) {
        this.schemaCache.set(cacheKey, compiledSchema);
      }
      
      return compiledSchema;
    } catch (error) {
      throw new Error(`Failed to compile JSON schema: ${error instanceof Error ? error.message : String(error)}`);
    }
  }

  /**
   * Validate that a schema is well-formed before compilation
   */
  static validateSchemaStructure(schema: any): { valid: boolean; error?: string } {
    try {
      // Basic structure validation
      if (typeof schema !== 'object' || schema === null) {
        return { valid: false, error: 'Schema must be an object' };
      }

      if (!schema.type) {
        return { valid: false, error: 'Schema must have a type property' };
      }

      // Validate JSON Schema Draft 2020-12 compliance
      if (schema.$schema && schema.$schema !== 'https://json-schema.org/draft/2020-12/schema') {
        return { valid: false, error: `Unsupported schema version: ${schema.$schema}` };
      }

      // Try to compile to catch any structural issues
      compileSchema(schema as JsonSchema);
      
      return { valid: true };
    } catch (error) {
      return { 
        valid: false, 
        error: `Schema structure validation failed: ${error instanceof Error ? error.message : String(error)}`
      };
    }
  }

  /**
   * Generate default data from a compiled schema
   */
  static generateDefaultData(compiledSchema: any): any {
    try {
      return compiledSchema.getData();
    } catch (error) {
      throw new Error(`Failed to generate default data: ${error instanceof Error ? error.message : String(error)}`);
    }
  }

  /**
   * Clear the schema cache (useful for testing)
   */
  static clearCache(): void {
    this.schemaCache.clear();
  }

  /**
   * Get cache statistics
   */
  static getCacheStats(): { size: number; keys: string[] } {
    return {
      size: this.schemaCache.size,
      keys: Array.from(this.schemaCache.keys())
    };
  }
}