# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## Project Overview

This is a chezmoi MCP (Model Context Protocol) server implementation using Bun as the package manager and runtime. The project provides a complete MCP server that exposes all chezmoi CLI commands to LLM clients through structured tool interfaces.

## Implementation Status

All chezmoi functionality is now available through MCP:

- ✅ **52 tools implemented** - Complete chezmoi CLI coverage (100% functionality)
- ✅ **5 tool categories** - File Management, Information, Repository, Utility, Encryption
- ✅ **MCP server** with SDK integration and signal handling
- ✅ **Command execution engine** with timeout and security validation
- ✅ **Tool registry system** for organizing all commands
- ✅ **Comprehensive parameter validation** using JSON Schema 2020-12
- ✅ **Output parsing framework** with structured responses and fallback
- ✅ **Error handling** with comprehensive structured responses
- ✅ **Complete test coverage** - All unit and integration tests passing
- ✅ **Security validated** - Command injection prevention across all tools

## Package Manager and Runtime

- **Package Manager**: Bun (configured in `mise.toml`)
- **Runtime**: Bun (latest version via mise)
- **Lock File**: `bun.lock`

## Dependencies

The project depends on the following:
- `@modelcontextprotocol/sdk` ^1.0.0
- `json-schema-library` ^10.0.0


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

## Project Structure

```
├── src/
│   ├── index.ts              # Main entry point with signal handling
│   ├── server.ts             # MCP server implementation
│   ├── types/
│   │   └── index.ts          # TypeScript interfaces and types
│   ├── utils/
│   │   ├── executor.ts       # Command execution engine
│   │   ├── response-formatter.ts  # Response formatting utilities
│   │   └── validator.ts      # Parameter validation
│   ├── tools/
│   │   ├── base.ts           # Base tool class with common functionality
│   │   ├── registry.ts       # Tool registration system (all 5 categories)
│   │   ├── file-management.ts # File operations - 12 commands
│   │   ├── information.ts    # Information commands - 17 commands
│   │   ├── repository.ts     # Repository operations - 6 commands
│   │   ├── utility.ts        # Utility commands - 15 commands
│   │   └── encryption.ts     # Encryption commands - 2 commands (NEW)
│   └── parsers/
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

## Development Notes

The MCP server exposes all chezmoi commands through structured tool interfaces. Each tool category is implemented as a separate class inheriting from BaseTool. The server handles:

- Command validation and execution
- Parameter schema validation
- Output parsing with fallback to raw output
- Error handling with structured responses
- Security validation to prevent dangerous operations

When modifying commands, ensure proper parameter validation and maintain the existing response structure.

## Command Coverage Summary

### Tool Distribution (52 total)
- **File Management**: 12 commands - Complete file operation coverage
- **Information**: 17 commands - All status and inspection commands  
- **Repository**: 6 commands - Full repository lifecycle management
- **Utility**: 15 commands - All utility operations and shell completions
- **Encryption**: 2 commands - Age encryption/decryption support

### Recent Phase 3-4 Additions (17 commands)
The implementation was completed with these final commands:
- System information (dump, dump-config, help, license, version)
- Backup and maintenance (archive, upgrade, edit-config)
- Alternative management (manage, unmanage, rm, edit-config-template)
- Encryption support (age encrypt/decrypt)
- Shell completions (PowerShell, Fish, Zsh)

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