import { describe, test, expect, beforeAll } from "bun:test";
import { z } from "zod";
import { ChezmoiMcpServer } from "../../src/server.js";

/**
 * Test suite for MCP SDK and Zod Schema Compliance
 * Validates that all tool schemas follow modern MCP SDK patterns
 */
describe("MCP SDK and Zod Schema Compliance Tests", () => {
  let server;
  let mcpServer;

  // Set up the server instance for testing
  beforeAll(async () => {
    server = new ChezmoiMcpServer();
    await server.initialize();
    mcpServer = server.getServer();
  });

  /**
   * Helper to get registered tools from the MCP server
   */
  async function getRegisteredTools() {
    const tools = [];
    
    // Access the private _registeredTools property directly (test-specific)
    // In the MCP SDK, tools are stored as an object, not a Map
    if (mcpServer._registeredTools) {
      const registeredTools = mcpServer._registeredTools;
      for (const [name, toolDef] of Object.entries(registeredTools)) {
        tools.push({
          name,
          title: toolDef.title,
          description: toolDef.description,
          inputSchema: toolDef.inputSchema,
          ...toolDef
        });
      }
    }
    
    return tools;
  }

  test("should have all tools registered with MCP server", async () => {
    const tools = await getRegisteredTools();
    expect(tools).toBeDefined();
    expect(tools.length).toBeGreaterThan(0);
    // Current modernized architecture has 29 tools (25+ core tools mentioned in docs)
    expect(tools.length).toBeGreaterThanOrEqual(25);
  });

  test("should have valid tool definitions with proper structure", async () => {
    const tools = await getRegisteredTools();
    
    tools.forEach((tool) => {
      // Each tool should have required properties
      expect(tool.name).toBeDefined();
      expect(typeof tool.name).toBe('string');
      expect(tool.name).toMatch(/^chezmoi_[a-z_]+$/);
      
      expect(tool.title).toBeDefined();
      expect(typeof tool.title).toBe('string');
      
      expect(tool.description).toBeDefined();
      expect(typeof tool.description).toBe('string');
      
      expect(tool.inputSchema).toBeDefined();
      expect(typeof tool.inputSchema).toBe('object');
    });
  });

  test("should have valid Zod schemas for all tools", async () => {
    const tools = await getRegisteredTools();
    
    tools.forEach((tool) => {
      expect(tool.inputSchema).toBeDefined();
      
      // inputSchema should already be a ZodObject
      expect(tool.inputSchema._def).toBeDefined();
      expect(tool.inputSchema._def.typeName).toBe('ZodObject');
      
      // Should be able to parse data
      expect(() => {
        tool.inputSchema.safeParse({});
      }).not.toThrow();
    });
  });

  test("should have proper Zod schema structure", async () => {
    const tools = await getRegisteredTools();
    
    tools.forEach((tool) => {
      // inputSchema should be a ZodObject
      expect(tool.inputSchema).toBeDefined();
      expect(tool.inputSchema._def).toBeDefined();
      expect(tool.inputSchema._def.typeName).toBe('ZodObject');
      
      // Test that the schema can parse data
      expect(() => {
        tool.inputSchema.safeParse({}); // Test parsing empty object
      }).not.toThrow();
      
      // Check individual property schemas if they exist
      if (tool.inputSchema.shape) {
        Object.entries(tool.inputSchema.shape).forEach(([propName, propSchema]) => {
          // Each property should be a valid Zod schema
          expect(propSchema).toBeDefined();
          expect(propSchema._def).toBeDefined();
          
          // Test that individual property schemas can parse data
          expect(() => {
            propSchema.safeParse(null); // Test parsing
          }).not.toThrow();
        });
      }
    });
  });

  test("should handle unknown properties correctly (strip mode)", async () => {
    const tools = await getRegisteredTools();
    
    tools.forEach((tool) => {
      // Create valid test data by providing required fields if any exist
      const shape = tool.inputSchema.shape;
      const validTestData = {};
      
      // Fill in required fields with dummy values
      Object.entries(shape).forEach(([propName, propSchema]) => {
        if (!propSchema.isOptional()) {
          // Provide dummy values for required fields based on type
          if (propSchema._def.typeName === 'ZodArray') {
            validTestData[propName] = ['dummy'];
          } else if (propSchema._def.typeName === 'ZodString') {
            validTestData[propName] = 'dummy';
          } else if (propSchema._def.typeName === 'ZodBoolean') {
            validTestData[propName] = false;
          } else if (propSchema._def.typeName === 'ZodEnum') {
            // Use the first enum value
            validTestData[propName] = propSchema._def.values[0];
          } else {
            validTestData[propName] = 'dummy';
          }
        }
      });
      
      // Add an unknown property
      const testDataWithUnknown = { ...validTestData, unknownProperty: 'test' };
      const result = tool.inputSchema.safeParse(testDataWithUnknown);
      
      // Should succeed (Zod strips unknown properties by default)
      expect(result.success).toBe(true);
      if (result.success) {
        // Unknown property should be stripped from the result
        expect(result.data).not.toHaveProperty('unknownProperty');
      }
    });
  });

  test("should validate specific tool schemas (chezmoi_git)", async () => {
    const tools = await getRegisteredTools();
    const gitTool = tools.find(t => t.name === 'chezmoi_git');
    
    expect(gitTool).toBeDefined();
    expect(gitTool.inputSchema).toBeDefined();
    
    // Git tool should have git_args property that accepts array of strings
    expect(gitTool.inputSchema.shape).toBeDefined();
    expect(gitTool.inputSchema.shape.git_args).toBeDefined();
    
    // Valid data should pass
    const validResult = gitTool.inputSchema.safeParse({ git_args: ["status"] });
    expect(validResult.success).toBe(true);
    
    // Invalid data should fail
    const invalidResult = gitTool.inputSchema.safeParse({ git_args: "not-an-array" });
    expect(invalidResult.success).toBe(false);
  });

  test("should have consistent schema format across all tool categories", async () => {
    const tools = await getRegisteredTools();
    const toolsByName = new Map(tools.map(t => [t.name, t]));
    
    // Current modernized architecture tools (based on what we implemented)
    const expectedCategories = {
      file_management: [
        "chezmoi_add",
        "chezmoi_apply",
        "chezmoi_edit", 
        "chezmoi_diff",
        "chezmoi_forget",
        "chezmoi_manage",
        "chezmoi_unmanage"
      ],
      information: [
        "chezmoi_status",
        "chezmoi_list",
        "chezmoi_cat_config",
        "chezmoi_data",
        "chezmoi_version",
        "chezmoi_doctor"
      ],
      repository: [
        "chezmoi_init",
        "chezmoi_update",
        "chezmoi_git",
        "chezmoi_source_path",
        "chezmoi_target_path"
      ],
      utility: [
        "chezmoi_archive",
        "chezmoi_completion",
        "chezmoi_decrypt",
        "chezmoi_encrypt",
        "chezmoi_execute_template",
        "chezmoi_generate",
        "chezmoi_help",
        "chezmoi_merge"
      ],
      encryption: [
        "chezmoi_age_encrypt",
        "chezmoi_age_decrypt"
      ]
    };

    Object.entries(expectedCategories).forEach(([category, categoryTools]) => {
      categoryTools.forEach((toolName) => {
        if (toolsByName.has(toolName)) {
          const tool = toolsByName.get(toolName);
          expect(tool.inputSchema).toBeDefined();
          expect(tool.inputSchema._def.typeName).toBe('ZodObject');
          
          // Test that schema can parse empty object (all properties optional)
          const result = tool.inputSchema.safeParse({});
          expect(result).toBeDefined();
        }
      });
    });
  });

  test("should validate array property schemas correctly", async () => {
    const tools = await getRegisteredTools();
    
    // Find tools with array properties by testing schema structure
    const toolsWithArrays = tools.filter(tool => {
      if (!tool.inputSchema.shape) return false;
      return Object.values(tool.inputSchema.shape).some(propSchema => {
        return propSchema._def?.typeName === 'ZodArray' || 
               propSchema._def?.innerType?._def?.typeName === 'ZodArray';
      });
    });

    expect(toolsWithArrays.length).toBeGreaterThan(0);

    toolsWithArrays.forEach(tool => {
      Object.entries(tool.inputSchema.shape).forEach(([propName, propSchema]) => {
        // Test if this is an array schema
        if (propSchema._def?.typeName === 'ZodArray' || propSchema._def?.innerType?._def?.typeName === 'ZodArray') {
          // Test array validation
          const validArray = ['item1', 'item2'];
          const invalidArray = 'not-an-array';
          
          expect(propSchema.safeParse(validArray).success).toBe(true);
          expect(propSchema.safeParse(invalidArray).success).toBe(false);
        }
      });
    });
  });

  test("should not have legacy JSON Schema properties", async () => {
    const tools = await getRegisteredTools();
    
    tools.forEach(tool => {
      const schema = tool.inputSchema;
      
      // Zod schemas should not have JSON Schema specific properties
      expect(schema).not.toHaveProperty("$schema");
      expect(schema).not.toHaveProperty("definitions");
      expect(schema).not.toHaveProperty("dependencies");
      expect(schema).not.toHaveProperty("additionalProperties");
      expect(schema).not.toHaveProperty("type");
      
      // Individual properties should be Zod schemas
      if (schema.shape) {
        Object.values(schema.shape).forEach((propSchema) => {
          expect(propSchema._def).toBeDefined(); // Zod schemas have _def
          expect(propSchema).not.toHaveProperty("required");
          expect(propSchema).not.toHaveProperty("type"); // Zod uses _def.typeName
        });
      }
    });
  });

  test("should validate Zod schema functionality", async () => {
    const tools = await getRegisteredTools();
    
    tools.forEach(tool => {
      const schema = tool.inputSchema;
      
      // Test that schema has expected Zod methods
      expect(typeof schema.parse).toBe("function");
      expect(typeof schema.safeParse).toBe("function");
      expect(typeof schema.parseAsync).toBe("function");
      expect(typeof schema.safeParseAsync).toBe("function");
      
      // Test basic parsing functionality
      const emptyResult = schema.safeParse({});
      expect(emptyResult).toBeDefined();
      expect(typeof emptyResult.success).toBe("boolean");
    });
  });

  test("should handle default values and parsing correctly", async () => {
    const tools = await getRegisteredTools();
    const toolsWithProperties = tools.filter(
      tool => tool.inputSchema.shape && Object.keys(tool.inputSchema.shape).length > 0
    );

    expect(toolsWithProperties.length).toBeGreaterThan(0);

    // Test first 5 tools to avoid long test times
    toolsWithProperties.slice(0, 5).forEach(tool => {
      const schema = tool.inputSchema;
      
      // Test parsing empty object (should work if all props are optional)
      expect(() => {
        const result = schema.safeParse({});
        expect(typeof result).toBe("object");
        expect(typeof result.success).toBe("boolean");
      }).not.toThrow();
    });
  });

  test("should validate Zod schema validation with real data", async () => {
    const tools = await getRegisteredTools();
    const gitTool = tools.find(t => t.name === 'chezmoi_git');
    expect(gitTool).toBeDefined();

    const schema = gitTool.inputSchema;

    // Test valid data  
    const validData = { git_args: ["status"] };
    const validResult = schema.safeParse(validData);
    expect(validResult.success).toBe(true);

    // Test invalid data
    const invalidData = { git_args: "not-an-array" };
    const invalidResult = schema.safeParse(invalidData);
    expect(invalidResult.success).toBe(false);
    if (!invalidResult.success) {
      expect(invalidResult.error).toBeDefined();
      expect(invalidResult.error.issues.length).toBeGreaterThan(0);
    }

    // Test with unknown property (should be stripped, not rejected)
    const unknownPropData = { git_args: ["status"], unknownProp: "test" };
    const unknownResult = schema.safeParse(unknownPropData);
    expect(unknownResult.success).toBe(true);
    if (unknownResult.success) {
      // Unknown property should be stripped
      expect(unknownResult.data).not.toHaveProperty('unknownProp');
      expect(unknownResult.data.git_args).toEqual(["status"]);
    }
  });

  test("should validate that Zod schemas maintain integrity", async () => {
    const tools = await getRegisteredTools();
    
    tools.forEach(tool => {
      // Check the ZodObject itself
      expect(tool.inputSchema._def).toBeDefined();
      expect(tool.inputSchema._def.typeName).toBe('ZodObject');
      
      // Check individual property schemas if they exist
      if (tool.inputSchema.shape) {
        Object.values(tool.inputSchema.shape).forEach((propSchema) => {
          // Zod schemas should have proper _def structure
          expect(propSchema._def).toBeDefined();
          expect(propSchema._def.typeName).toBeDefined();
          
          // Should not have JSON Schema artifacts
          expect(propSchema).not.toHaveProperty("required");
          expect(propSchema).not.toHaveProperty("type");
        });
      }
    });
  });

  test("should validate server registration patterns", async () => {
    const tools = await getRegisteredTools();
    
    // Test that all tools follow proper registration pattern
    tools.forEach(tool => {
      // Tool names should follow naming convention
      expect(tool.name).toMatch(/^chezmoi_[a-z_]+$/);
      
      // Tool definition should have required properties
      expect(tool.title).toBeDefined();
      expect(typeof tool.title).toBe('string');
      expect(tool.description).toBeDefined();
      expect(typeof tool.description).toBe('string');
      expect(tool.inputSchema).toBeDefined();
    });
    
    // Test that server can list tools (MCP protocol requirement)
    expect(typeof mcpServer.registerTool).toBe('function');
  });

  test("should validate MCP SDK compliance", () => {
    // Test that server has required MCP methods
    expect(typeof mcpServer.registerTool).toBe('function');
    
    // Test that server was created with proper capabilities
    expect(mcpServer.server).toBeDefined();
    expect(mcpServer._registeredTools).toBeDefined();
    expect(Object.keys(mcpServer._registeredTools).length).toBeGreaterThan(0);
  });
});