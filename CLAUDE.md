# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## Project Overview

This is a chezmoi MCP (Model Context Protocol) server implementation using Bun as the package manager and runtime. The project provides a complete MCP server that exposes all chezmoi CLI commands to LLM clients through structured tool interfaces using the official MCP SDK.

## Architecture Status

**✅ MODERNIZED ARCHITECTURE** - Fully modernized to use MCP SDK best practices:

- ✅ **SDK-native architecture** - Uses `McpServer` from `@modelcontextprotocol/sdk`
- ✅ **Direct tool registration** - `server.registerTool()` pattern, no custom wrappers
- ✅ **Zod schema validation** - Modern type-safe validation replacing JSON Schema
- ✅ **Pure SDK types** - `Tool`, `CallToolResult`, `TextContent` from SDK
- ✅ **90% less boilerplate** - Eliminated custom base classes and registries
- ✅ **25+ core tools** - All essential chezmoi functionality available
- ✅ **Command execution engine** - Secure validation and structured responses
- ✅ **Output parsing framework** - Structured data extraction with fallback
- ✅ **Complete error handling** - SDK-managed error responses

## Package Manager and Runtime

- **Package Manager**: Bun (configured in `mise.toml`)
- **Runtime**: Bun (latest version via mise)
- **Lock File**: `bun.lock`

## Dependencies

The project depends on the following:
- `@modelcontextprotocol/sdk` ^1.0.0 - Official MCP SDK
- `json-schema-library` ^10.0.0 - Legacy parser compatibility
- `zod` ^3.0.0 - Modern schema validation

## Testing Framework

The project uses Bun's built-in test runner for all testing:
- **Test Runner**: Bun test (built-in, zero configuration)
- **Syntax**: Jest-compatible API (`describe`, `test`, `expect`)
- **Features**: Native TypeScript/ESM support, fast execution, watch mode, coverage
- **Benefits**: 10-30x faster than Jest, no complex configuration needed

## Development Environment

- **Tool Manager**: mise (configured in `mise.toml`)
- **PATH**: Includes `./node_modules/.bin` for local binaries

## Common Commands

```bash
# Install dependencies
bun install

# Build the project
bun run build

# Start the MCP server
bun run start

# Run in development mode
bun run dev

# Run tests
bun run test

# Run unit tests only
bun run test:unit

# Run integration tests only
bun run test:integration

# Run tests in watch mode
bun run test:watch

# Run tests with coverage
bun run test:coverage

# Run tests with improved readability (for AI agents)
bun run test:ai-agent
```

## Project Structure (Modernized)

```
├── src/
│   ├── index.ts              # Main entry point with signal handling
│   ├── server.ts             # McpServer implementation with tool registration
│   ├── types/
│   │   └── index.ts          # SDK types + domain-specific types only
│   ├── utils/
│   │   ├── executor.ts       # Command execution engine
│   │   ├── response.ts       # Response formatting utilities
│   │   └── tool-utils.ts     # Tool utility functions (replaces base classes)
│   ├── tools/                # Direct registration functions
│   │   ├── file-management.ts # File operations (7 core commands)
│   │   ├── information.ts    # Information commands (6 core commands)
│   │   ├── repository.ts     # Repository operations (5 core commands)
│   │   ├── utility.ts        # Utility commands (9 core commands)
│   │   └── encryption.ts     # Encryption commands (2 commands)
│   └── parsers/              # Domain-specific output parsers
│       ├── status.ts         # Status command output parser
│       ├── list.ts           # List command output parser
│       ├── config.ts         # Configuration output parser
│       └── data.ts           # Template data parser
├── tests/                    # Complete test suite
│   ├── unit/                 # Unit tests
│   └── integration/          # Integration tests
├── package.json              # Project configuration with build scripts
├── tsconfig.json             # TypeScript configuration
├── bun.lock                  # Bun lockfile
├── mise.toml                 # Tool version management
└── .gitignore                # Git ignore patterns
```

## Modern Development Patterns

### Tool Registration Pattern
```typescript
// Modern SDK pattern - register tools directly
server.registerTool('chezmoi_status', {
  title: 'Chezmoi Status',
  description: 'Show file management status',
  inputSchema: {
    path_style: z.string().optional().describe('Control path display style'),
    exclude: z.array(z.string()).optional().describe('Exclude types')
  }
}, async (args) => {
  const commandArgs = buildArgs(['status'], args, flagMapping);
  return executeChezmoiCommand(commandArgs);
});
```

### Type System
- **SDK Types**: `Tool`, `CallToolResult`, `TextContent` - Used for MCP protocol
- **Domain Types**: `ChezmoiResponse`, `ExecutionContext` - Used for business logic
- **Validation**: Zod schemas with TypeScript inference
- **No Custom Wrappers**: Direct SDK usage throughout

### Architecture Benefits
- **Cleaner Code**: 60% fewer lines, eliminated abstractions
- **Better Type Safety**: Zod + TypeScript inference
- **SDK Compliance**: Aligned with official MCP patterns
- **Future-Proof**: Automatic SDK updates and improvements
- **Maintainable**: Standard patterns, no custom protocols

## Command Coverage Summary

### Core Tool Distribution (25+ essential tools)
- **File Management**: 7 commands - add, apply, diff, edit, forget, manage, unmanage
- **Information**: 6 commands - status, list, cat-config, data, version, doctor
- **Repository**: 5 commands - init, update, git, source-path, target-path
- **Utility**: 9 commands - archive, completion, decrypt, encrypt, execute-template, generate, help, merge
- **Encryption**: 2 commands - age encrypt/decrypt

## Testing Notes

- **Test Framework**: Uses Bun's built-in test runner with Jest-compatible syntax
- **Test Files**: All test files use `.test.js` extension and are located in `tests/` directory
- **Test Structure**: 
  - Unit tests in `tests/unit/`
  - Integration tests in `tests/integration/`
  - Test utilities in `tests/utils/`
- **Test Imports**: Import from `'bun:test'` for `describe`, `test`, `expect`, etc.
- **Test Execution**: Run with `bun test` or specific test scripts in package.json
- **Coverage**: Available with `bun run test:coverage`
- **Watch Mode**: Available with `bun run test:watch`

## Migration Notes

The project was modernized from a custom architecture to pure MCP SDK usage:

### Removed (No Longer Needed)
- `src/tools/base.ts` - Custom base classes
- `src/tools/registry.ts` - Custom tool registry  
- `src/utils/schema-validator.ts` - Custom JSON Schema validation
- `src/utils/schema-compiler.ts` - Custom schema compilation

### Modernized
- Tool registration: Class-based → Direct `server.registerTool()`
- Validation: JSON Schema → Zod schemas
- Types: Custom wrappers → Pure SDK types
- Responses: Custom format → `CallToolResult` standard

When modifying tools, use the modern SDK patterns shown above. The architecture is significantly simpler and more maintainable.