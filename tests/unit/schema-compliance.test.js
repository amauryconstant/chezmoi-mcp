import { describe, test, expect, beforeAll } from 'bun:test';
import { ToolRegistry } from '../../src/tools/registry.js';
import { SchemaCompiler } from '../../src/utils/schema-compiler.js';
import { SchemaValidator } from '../../src/utils/schema-validator.js';

/**
 * Test suite for JSON Schema Draft 2020-12 compliance
 * Validates that all tool schemas follow the specification correctly
 */

let allTools = [];

describe('JSON Schema Draft 2020-12 Compliance Tests', () => {
  // Load all tools once before running tests
  let toolRegistry;
  
  beforeAll(async () => {
    toolRegistry = new ToolRegistry();
    allTools = toolRegistry.getAllTools();
  });

  test('should have all tools registered', () => {
    expect(allTools).toBeDefined();
    expect(Array.isArray(allTools)).toBe(true);
    expect(allTools.length).toBeGreaterThan(0);
  });

  test('should have JSON Schema Draft 2020-12 identifier on all schemas', () => {
    allTools.forEach((tool, index) => {
      const schema = tool.inputSchema;
      
      // Should compile without errors
      expect(() => {
        SchemaCompiler.compileToolSchema(tool.name, schema);
      }).not.toThrow();
    });
  });

  test('should have type "object" on all tool schemas', () => {
    allTools.forEach((tool, index) => {
      expect(tool.inputSchema.type).toBe('object');
    });
  });

  test('should have additionalProperties set to false on all schemas', () => {
    allTools.forEach((tool, index) => {
      expect(tool.inputSchema.additionalProperties).toBe(false);
    });
  });

  test('should have required as array at root level only (not on individual properties)', () => {
    allTools.forEach((tool, index) => {
      const schema = tool.inputSchema;
      
      // Root level required should be an array if it exists
      if (schema.required) {
        expect(Array.isArray(schema.required)).toBe(true);
      }
      
      // Check that properties don't have 'required' field
      if (schema.properties) {
        Object.entries(schema.properties).forEach(([propName, propSchema]) => {
          expect(propSchema).not.toHaveProperty('required');
        });
      }
    });
  });

  test('should have properties as object type with proper structure', () => {
    allTools.forEach((tool, index) => {
      const schema = tool.inputSchema;
      
      if (schema.properties) {
        expect(typeof schema.properties).toBe('object');
        
        Object.entries(schema.properties).forEach(([propName, propSchema]) => {
          // Each property should have a type
          expect(propSchema).toHaveProperty('type');
          expect(typeof propSchema.type).toBe('string');
        });
      }
    });
  });

  test('should have $schema field pointing to JSON Schema Draft 2020-12', () => {
    allTools.forEach((tool, index) => {
      const schema = tool.inputSchema;
      expect(schema.$schema).toBe('https://json-schema.org/draft/2020-12/schema');
    });
  });

  test('should have proper enum validation on enum properties', () => {
    allTools.forEach(tool => {
      const schema = tool.inputSchema;
      
      if (schema.properties) {
        Object.entries(schema.properties).forEach(([propName, propSchema]) => {
          if (propSchema.enum) {
            expect(Array.isArray(propSchema.enum)).toBe(true);
            expect(propSchema.enum.length).toBeGreaterThan(0);
          }
        });
      }
    });
  });

  test('should have consistent schema format across all tool categories', () => {
    const categories = {
      file_management: ['chezmoi_add', 'chezmoi_apply', 'chezmoi_edit', 'chezmoi_diff', 'chezmoi_forget', 'chezmoi_destroy', 'chezmoi_chattr', 'chezmoi_re_add', 'chezmoi_manage', 'chezmoi_unmanage', 'chezmoi_edit_config_template'],
      information: ['chezmoi_status', 'chezmoi_list', 'chezmoi_cat_config', 'chezmoi_source_path', 'chezmoi_target_path', 'chezmoi_doctor', 'chezmoi_cat', 'chezmoi_data', 'chezmoi_verify', 'chezmoi_managed', 'chezmoi_unmanaged', 'chezmoi_ignored'],
      repository: ['chezmoi_init', 'chezmoi_update', 'chezmoi_git', 'chezmoi_import', 'chezmoi_state', 'chezmoi_purge'],
      utility: ['chezmoi_completion', 'chezmoi_encrypt', 'chezmoi_decrypt', 'chezmoi_generate', 'chezmoi_merge', 'chezmoi_secret', 'chezmoi_cd', 'chezmoi_execute_template', 'chezmoi_merge_all']
    };
    
    Object.entries(categories).forEach(([category, toolNames]) => {
      toolNames.forEach(toolName => {
        const tool = allTools.find(t => t.name === toolName);
        expect(tool).toBeDefined();
        
        const schema = tool.inputSchema;
        expect(schema.$schema).toBe('https://json-schema.org/draft/2020-12/schema');
        expect(schema.type).toBe('object');
        expect(schema.additionalProperties).toBe(false);
        
        // If has properties, should be object
        if (schema.properties) {
          expect(typeof schema.properties).toBe('object');
        }
      });
    });
  });

  test('should validate correct array property structures', () => {
    allTools.forEach(tool => {
      const schema = tool.inputSchema;
      
      if (schema.properties) {
        Object.entries(schema.properties).forEach(([propName, propSchema]) => {
          if (propSchema.type === 'array') {
            expect(propSchema).toHaveProperty('items');
            expect(typeof propSchema.items).toBe('object');
            expect(propSchema.items).toHaveProperty('type');
          }
        });
      }
    });
  });

  test('should validate boolean properties have correct type only', () => {
    allTools.forEach(tool => {
      const schema = tool.inputSchema;
      
      if (schema.properties) {
        Object.entries(schema.properties).forEach(([propName, propSchema]) => {
          if (propSchema.type === 'boolean') {
            // Boolean properties should only have type and description
            const allowedKeys = ['type', 'description'];
            Object.keys(propSchema).forEach(key => {
              expect(allowedKeys).toContain(key);
            });
          }
        });
      }
    });
  });

  test('should validate string properties with enum have proper structure', () => {
    allTools.forEach(tool => {
      const schema = tool.inputSchema;
      
      if (schema.properties) {
        Object.entries(schema.properties).forEach(([propName, propSchema]) => {
          if (propSchema.type === 'string' && propSchema.enum) {
            expect(Array.isArray(propSchema.enum)).toBe(true);
            propSchema.enum.forEach(value => {
              expect(typeof value).toBe('string');
            });
          }
        });
      }
    });
  });

  test('should validate schema compilation works for all tools', () => {
    allTools.forEach(tool => {
      expect(() => {
        const compiledSchema = SchemaCompiler.compileToolSchema(tool.name, tool.inputSchema);
        expect(compiledSchema).toBeDefined();
      }).not.toThrow();
    });
  });

  test('should validate default data generation works for all tools', () => {
    allTools.forEach(tool => {
      const compiledSchema = SchemaCompiler.compileToolSchema(tool.name, tool.inputSchema);
      expect(() => {
        const defaultData = SchemaCompiler.generateDefaultData(compiledSchema);
        expect(typeof defaultData).toBe('object');
      }).not.toThrow();
    });
  });

  test('should validate schema validation functionality', () => {
    // Test validation with valid and invalid data
    const gitTool = allTools.find(tool => tool.name === 'chezmoi_git');
    expect(gitTool).toBeDefined();
    
    // Test valid data
    const validData = { args: ['status'] };
    const validResult = SchemaValidator.validateToolParameters(gitTool.name, validData, gitTool.inputSchema);
    expect(validResult.valid).toBe(true);
    
    // Test invalid data
    const invalidData = { args: 'not-an-array' };
    const invalidResult = SchemaValidator.validateToolParameters(gitTool.name, invalidData, gitTool.inputSchema);
    expect(invalidResult.valid).toBe(false);
    expect(invalidResult.errors).toBeDefined();
    expect(invalidResult.errors.length).toBeGreaterThan(0);
    
    // Test missing required field
    const missingResult = SchemaValidator.validateToolParameters(gitTool.name, {}, gitTool.inputSchema);
    expect(missingResult.valid).toBe(false);
    expect(missingResult.errors).toBeDefined();
    expect(invalidResult.errors.length).toBeGreaterThan(0);
  });

  test('should validate that tool handler creation preserves schema integrity', () => {
    // All properties should be clean of 'required' field
    allTools.forEach(tool => {
      Object.values(tool.inputSchema.properties || {}).forEach(prop => {
        expect(prop).not.toHaveProperty('required');
      });
    });
  });

  test('should validate schema structure validation', () => {
    // Test valid schema structure
    const validSchema = {
      $schema: 'https://json-schema.org/draft/2020-12/schema',
      type: 'object',
      additionalProperties: false,
      properties: {
        name: { type: 'string' }
      }
    };
    
    const validResult = SchemaCompiler.validateSchemaStructure(validSchema);
    expect(validResult.valid).toBe(true);
    
    // Test invalid schema structure
    const invalidSchema = {
      // missing type
      properties: {
        name: { type: 'string' }
      }
    };
    
    const invalidResult = SchemaCompiler.validateSchemaStructure(invalidSchema);
    expect(invalidResult.valid).toBe(false);
    expect(invalidResult.error).toBeDefined();
  });
});