import { describe, test, expect, beforeAll } from "bun:test";
import { ToolRegistry } from "../../src/tools/registry.js";
import { SchemaCompiler } from "../../src/utils/schema-compiler.js";
import { SchemaValidator } from "../../src/utils/schema-validator.js";

/**
 * Test suite for JSON Schema Draft 2020-12 compliance
 * Validates that all tool schemas follow the specification correctly
 */
describe("JSON Schema Draft 2020-12 Compliance Tests", () => {
  let toolRegistry;
  let allTools;

  // Set up the tool registry once for all tests
  beforeAll(async () => {
    toolRegistry = new ToolRegistry();
    await toolRegistry.registerAllTools();
    allTools = toolRegistry.getAllTools();
  });

  test("should have all tools registered", () => {
    expect(allTools).toBeDefined();
    expect(allTools.length).toBeGreaterThan(0);
    expect(allTools.length).toBe(51);
  });

  test("should have JSON Schema Draft 2020-12 identifier on all schemas", () => {
    allTools.forEach((tool, index) => {
      expect(tool.inputSchema).toBeDefined();
      expect(tool.inputSchema.$schema).toBe(
        "https://json-schema.org/draft/2020-12/schema"
      );

      // Validate that schemas can be compiled by json-schema-library
      expect(() => {
        SchemaCompiler.compileToolSchema(tool.name, tool.inputSchema);
      }).not.toThrow();
    });
  });

  test('should have type "object" on all tool schemas', () => {
    allTools.forEach((tool, index) => {
      expect(tool.inputSchema.type).toBe("object");
    });
  });

  test("should have additionalProperties set to false on all schemas", () => {
    allTools.forEach((tool, index) => {
      expect(tool.inputSchema).toHaveProperty("additionalProperties", false);
    });
  });

  test("should have required as array at root level only (not on individual properties)", () => {
    allTools.forEach((tool, index) => {
      const schema = tool.inputSchema;

      // Required should be an array at root level if present
      if (schema.required) {
        expect(Array.isArray(schema.required)).toBe(true);
        expect(schema.required.every((item) => typeof item === "string")).toBe(
          true
        );
      }

      // No individual properties should have 'required' field
      if (schema.properties) {
        Object.entries(schema.properties).forEach(([propName, propSchema]) => {
          expect(propSchema).not.toHaveProperty("required");
        });
      }
    });
  });

  test("should have proper property schema structure", () => {
    allTools.forEach((tool, index) => {
      const schema = tool.inputSchema;

      if (schema.properties) {
        Object.entries(schema.properties).forEach(([propName, propSchema]) => {
          // Each property should have a type
          expect(propSchema).toHaveProperty("type");
          expect(typeof propSchema.type).toBe("string");

          // Description should be a string if present
          if (propSchema.description) {
            expect(typeof propSchema.description).toBe("string");
          }

          // Enum should be an array if present
          if (propSchema.enum) {
            expect(Array.isArray(propSchema.enum)).toBe(true);
          }

          // Items should be an object for array types
          if (propSchema.type === "array" && propSchema.items) {
            expect(typeof propSchema.items).toBe("object");
            expect(propSchema.items).toHaveProperty("type");
          }
        });
      }
    });
  });

  test("should validate specific tool schemas that were problematic", () => {
    // Test the 15th tool (chezmoi_git) which was the source of the original error
    const gitTool = allTools.find((tool) => tool.name === "chezmoi_git");
    expect(gitTool).toBeDefined();

    const gitSchema = gitTool.inputSchema;
    expect(gitSchema.$schema).toBe(
      "https://json-schema.org/draft/2020-12/schema"
    );
    expect(gitSchema.type).toBe("object");
    expect(gitSchema.additionalProperties).toBe(false);
    expect(gitSchema.required).toEqual(["args"]);

    // Check that 'args' property doesn't have invalid 'required' field
    expect(gitSchema.properties.args).toBeDefined();
    expect(gitSchema.properties.args).not.toHaveProperty("required");
    expect(gitSchema.properties.args.type).toBe("array");
  });

  test("should have consistent schema format across all tool categories", () => {
    const categories = {
      file_management: [
        "chezmoi_add",
        "chezmoi_apply",
        "chezmoi_edit",
        "chezmoi_diff",
        "chezmoi_forget",
        "chezmoi_destroy",
        "chezmoi_chattr",
        "chezmoi_re_add",
      ],
      information: [
        "chezmoi_status",
        "chezmoi_list",
        "chezmoi_cat_config",
        "chezmoi_source_path",
        "chezmoi_target_path",
        "chezmoi_doctor",
        "chezmoi_cat",
        "chezmoi_data",
        "chezmoi_verify",
        "chezmoi_managed",
        "chezmoi_unmanaged",
        "chezmoi_ignored",
      ],
      repository: [
        "chezmoi_init",
        "chezmoi_update",
        "chezmoi_git",
        "chezmoi_import",
        "chezmoi_state",
        "chezmoi_purge",
      ],
      utility: [
        "chezmoi_completion",
        "chezmoi_encrypt",
        "chezmoi_decrypt",
        "chezmoi_generate",
        "chezmoi_merge",
        "chezmoi_secret",
        "chezmoi_cd",
        "chezmoi_execute_template",
        "chezmoi_merge_all",
      ],
    };

    Object.entries(categories).forEach(([category, toolNames]) => {
      toolNames.forEach((toolName) => {
        const tool = allTools.find((t) => t.name === toolName);
        expect(tool).toBeDefined();

        const schema = tool.inputSchema;
        expect(schema.$schema).toBe(
          "https://json-schema.org/draft/2020-12/schema"
        );
        expect(schema.type).toBe("object");
        expect(schema.additionalProperties).toBe(false);
      });
    });
  });

  test("should validate array property schemas correctly", () => {
    // Find tools with array properties
    const toolsWithArrays = allTools.filter((tool) => {
      if (!tool.inputSchema.properties) return false;
      return Object.values(tool.inputSchema.properties).some(
        (prop) => prop.type === "array"
      );
    });

    expect(toolsWithArrays.length).toBeGreaterThan(0);

    toolsWithArrays.forEach((tool) => {
      Object.entries(tool.inputSchema.properties).forEach(
        ([propName, propSchema]) => {
          if (propSchema.type === "array") {
            // Array properties should have items definition
            expect(propSchema.items).toBeDefined();
            expect(typeof propSchema.items).toBe("object");
            expect(propSchema.items).toHaveProperty("type");

            // Items should not have 'required' property
            expect(propSchema.items).not.toHaveProperty("required");
          }
        }
      );
    });
  });

  test("should not have legacy schema validation properties in wrong places", () => {
    allTools.forEach((tool) => {
      const schema = tool.inputSchema;

      // These should not exist at the root level in JSON Schema Draft 2020-12
      expect(schema).not.toHaveProperty("definitions");
      expect(schema).not.toHaveProperty("dependencies");

      // Properties should not have these at wrong levels
      if (schema.properties) {
        Object.values(schema.properties).forEach((propSchema) => {
          // 'required' should never be on individual properties
          expect(propSchema).not.toHaveProperty("required");
        });
      }
    });
  });

  test("should validate schema compilation and validation functionality", () => {
    // Test schema compilation for all tools
    allTools.forEach((tool) => {
      const compiledSchema = SchemaCompiler.compileToolSchema(
        tool.name,
        tool.inputSchema
      );
      expect(compiledSchema).toBeDefined();
      expect(typeof compiledSchema.validate).toBe("function");
      expect(typeof compiledSchema.getData).toBe("function");
    });
  });

  test("should validate data generation from schemas", () => {
    // Test that we can generate default data from schemas
    const toolsWithProperties = allTools.filter(
      (tool) =>
        tool.inputSchema.properties &&
        Object.keys(tool.inputSchema.properties).length > 0
    );

    expect(toolsWithProperties.length).toBeGreaterThan(0);

    toolsWithProperties.slice(0, 5).forEach((tool) => {
      // Test first 5 to avoid long test times
      const compiledSchema = SchemaCompiler.compileToolSchema(
        tool.name,
        tool.inputSchema
      );
      expect(() => {
        const defaultData = SchemaCompiler.generateDefaultData(compiledSchema);
        expect(typeof defaultData).toBe("object");
      }).not.toThrow();
    });
  });

  test("should validate schema validation functionality", () => {
    // Test validation with valid and invalid data
    const gitTool = allTools.find((tool) => tool.name === "chezmoi_git");
    expect(gitTool).toBeDefined();

    // Test valid data
    const validData = { args: ["status"] };
    const validResult = SchemaValidator.validateToolParameters(
      gitTool.name,
      validData,
      gitTool.inputSchema
    );
    expect(validResult.valid).toBe(true);

    // Test invalid data
    const invalidData = { args: "not-an-array" };
    const invalidResult = SchemaValidator.validateToolParameters(
      gitTool.name,
      invalidData,
      gitTool.inputSchema
    );
    expect(invalidResult.valid).toBe(false);
    expect(invalidResult.errors).toBeDefined();
    expect(invalidResult.errors.length).toBeGreaterThan(0);

    // Test missing required field
    const missingResult = SchemaValidator.validateToolParameters(
      gitTool.name,
      {},
      gitTool.inputSchema
    );
    expect(missingResult.valid).toBe(false);
    expect(missingResult.errors).toBeDefined();
    expect(invalidResult.errors.length).toBeGreaterThan(0);
  });

  test("should validate that tool handler creation preserves schema integrity", () => {
    // All properties should be clean of 'required' field
    allTools.forEach((tool) => {
      Object.values(tool.inputSchema.properties || {}).forEach((prop) => {
        expect(prop).not.toHaveProperty("required");
      });
    });
  });

  test("should validate schema structure validation", () => {
    // Test valid schema structure
    const validSchema = {
      $schema: "https://json-schema.org/draft/2020-12/schema",
      type: "object",
      properties: {
        name: { type: "string" },
      },
      additionalProperties: false,
    };

    const validResult = SchemaCompiler.validateSchemaStructure(validSchema);
    expect(validResult.valid).toBe(true);

    // Test invalid schema structure
    const invalidSchema = {
      // missing type
      properties: {
        name: { type: "string" },
      },
    };

    const invalidResult = SchemaCompiler.validateSchemaStructure(invalidSchema);
    expect(invalidResult.valid).toBe(false);
    expect(invalidResult.error).toBeDefined();
  });
});
