# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## Project Overview

This is a chezmoi MCP (Model Context Protocol) server implementation using Bun as the package manager and runtime. The project provides a complete MCP server that exposes all chezmoi CLI commands to LLM clients through structured tool interfaces.

## Implementation Status

The foundation has been fully implemented with:
- MCP server with SDK integration
- Command execution engine with timeout and security validation
- Tool registry system for organizing commands
- Comprehensive parameter validation
- Output parsing framework with fallback to raw output
- Error handling with structured responses
- All major chezmoi command categories implemented

## Package Manager and Runtime

- **Package Manager**: Bun (configured in `mise.toml`)
- **Runtime**: Bun (latest version via mise)
- **Lock File**: `bun.lock`

## Dependencies

The project depends on the Model Context Protocol SDK:
- `@modelcontextprotocol/sdk` ^1.15.1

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
│   │   ├── registry.ts       # Tool registration system
│   │   ├── file-management.ts # File operations (add, apply, edit, diff, etc.)
│   │   ├── information.ts    # Information commands (status, list, config, etc.)
│   │   ├── repository.ts     # Repository operations (init, update, git, etc.)
│   │   └── utility.ts        # Utility commands (completion, encrypt, etc.)
│   └── parsers/
│       ├── status.ts         # Status command output parser
│       ├── list.ts           # List command output parser
│       └── config.ts         # Configuration output parser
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