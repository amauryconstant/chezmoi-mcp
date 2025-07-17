# MCP Server Foundation

## Requirements

The MCP server must provide a foundation for exposing chezmoi CLI commands to any LLM client through the Model Context Protocol. The server should:

- Initialize and register with MCP protocol
- Define server capabilities and information
- Provide a tool registry for chezmoi commands
- Handle MCP client connections and requests
- Return structured responses in consistent format

## Design

### Server Structure
- Use `@modelcontextprotocol/sdk` as the foundation
- Create a main server class that handles MCP protocol communication
- Implement tool registry pattern for command registration
- Use TypeScript for type safety

### Response Format
All command responses will follow this structure:
```typescript
interface ChezmoiResponse {
  command: string;                // Full command that was executed
  exit_code: number;              // Process exit code (0 = success)
  working_directory: string;      // Directory where command was executed
  stdout: string;                 // Raw stdout output
  stderr: string;                 // Raw stderr output
  parsed_output?: any;            // Structured data when parsing is possible
  execution_time_ms?: number;     // Command execution time
}
```

### Parsed Output Examples
Different commands provide structured parsing when possible:

**Status Command**:
```typescript
parsed_output: {
  files: [
    { path: "~/.bashrc", source_status: "M", target_status: " " },
    { path: "~/.vimrc", source_status: "A", target_status: "A" }
  ]
}
```

**List Command**:
```typescript
parsed_output: {
  files: [
    { path: "~/.bashrc", type: "file", managed: true },
    { path: "~/.config/", type: "directory", managed: true }
  ]
}
```

**Configuration Command**:
```typescript
parsed_output: {
  sourceDir: "~/.local/share/chezmoi",
  destDir: "~",
  encryption: "age",
  // ... other config values
}
```

### Tool Interface Design
Each MCP tool follows a consistent interface pattern:

```typescript
interface ChezmoiTool {
  name: string;                   // Tool name (e.g., "chezmoi_add")
  description: string;            // Human-readable description
  inputSchema: {                  // JSON schema for parameters
    type: "object",
    properties: {
      // Command-specific parameters
    },
    required: string[];
  };
}
```

### Common Parameter Patterns
Many chezmoi commands share common parameters:

- `targets`: Array of file/directory paths
- `exclude`: Array of entry types to exclude
- `include`: Array of entry types to include
- `recursive`: Boolean for recursive operations
- `init`: Boolean to regenerate config before execution
- `parent_dirs`: Boolean to execute on parent directories

### Error Handling Strategy
- **Exit Code Mapping**: Map chezmoi exit codes to meaningful error messages
- **Stderr Parsing**: Extract actionable error information from stderr
- **Process Failures**: Handle spawn failures, timeouts, and permission issues
- **Validation**: Pre-validate parameters before command execution
- **Fallback**: Provide raw output when structured parsing fails

## Tasks

1. **Set up project structure**
   - Create `src/` directory with proper organization
   - Set up TypeScript configuration with strict mode
   - Configure package.json scripts for build, dev, and test
   - Set up development dependencies (TypeScript, @types/node, etc.)
   - Configure Bun-specific settings and scripts

2. **Implement MCP server foundation**
   - Create main server class with proper initialization
   - Initialize MCP server with SDK and proper configuration
   - Define server info with name, version, and capabilities
   - Implement proper server lifecycle management
   - Set up server connection handling and cleanup

3. **Create comprehensive command execution engine**
   - Implement process spawning utility with proper error handling
   - Handle working directory context and path resolution
   - Create response formatting with ChezmoiResponse interface
   - Add execution timing and performance monitoring
   - Implement proper stdout/stderr capture and handling
   - Handle process timeouts and resource management

4. **Set up advanced tool registry**
   - Create tool registration system with type safety
   - Define comprehensive tool interface for chezmoi commands
   - Implement tool discovery mechanism with categorization
   - Add tool parameter validation and schema generation
   - Support dynamic tool loading and registration
   - Implement tool documentation and help generation

5. **Add comprehensive error handling**
   - Handle process execution failures with detailed error messages
   - Implement timeout mechanisms with configurable limits
   - Add structured logging for debugging and monitoring
   - Handle exit code mapping to meaningful error messages
   - Implement stderr parsing for actionable error information
   - Add fallback mechanisms for failed operations

6. **Implement parameter validation system**
   - Create comprehensive parameter validation utilities
   - Handle type checking and conversion for all parameter types
   - Validate file paths, arrays, and complex objects
   - Implement parameter schema validation
   - Add parameter sanitization and security checks

7. **Add output parsing framework**
   - Create modular output parsing system
   - Implement parsers for different command output formats
   - Add structured response generation utilities
   - Handle parsing fallbacks when structured parsing fails
   - Support extensible parsing for new command types

8. **Implement security and safety measures**
   - Add input sanitization for all command parameters
   - Implement safe process execution with proper isolation
   - Add validation for potentially dangerous operations
   - Handle sensitive data (encryption, secrets) securely
   - Implement access controls and audit logging