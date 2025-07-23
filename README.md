# Chezmoi MCP Server

A Model Context Protocol (MCP) server that provides structured access to chezmoi CLI commands for LLM clients, built with the official MCP SDK.

## Overview

This modernized MCP server exposes essential chezmoi CLI functionality through structured tool interfaces, allowing LLM clients to manage dotfiles, templates, and configurations programmatically. The server uses the official MCP SDK with Zod validation and provides a clean, maintainable architecture.

## Features

- **✅ Modernized SDK Architecture** - Built with `@modelcontextprotocol/sdk` using best practices
- **✅ 25+ Core Tools** - Essential chezmoi functionality with clean interfaces
- **✅ Zod Schema Validation** - Type-safe parameter validation with TypeScript inference
- **✅ Structured Responses** - Standard MCP `CallToolResult` format with parsed data
- **✅ Security Controls** - Command validation to prevent dangerous operations
- **✅ Error Handling** - SDK-managed error reporting with structured responses
- **✅ Timeout Management** - Configurable command execution timeouts
- **✅ Clean Architecture** - 90% less boilerplate, direct tool registration

## Installation

1. Install dependencies:
```bash
bun install
```

2. Build the project:
```bash
bun run build
```

## Usage

### Starting the Server

```bash
bun run start
```

The server will start and listen for MCP connections on stdin/stdout.

### Available Tools

The server provides 25+ essential tools organized into five categories:

#### File Management (7 commands)
- `chezmoi_add` - Add files to chezmoi management
- `chezmoi_apply` - Apply changes to target files
- `chezmoi_edit` - Edit managed files
- `chezmoi_diff` - Show file differences
- `chezmoi_forget` - Stop managing files
- `chezmoi_manage` - Start managing files
- `chezmoi_unmanage` - Stop managing files (alternative)

#### Information & Status (6 commands)
- `chezmoi_status` - Show file management status
- `chezmoi_list` - List managed files
- `chezmoi_cat_config` - View configuration
- `chezmoi_data` - Output computed template data
- `chezmoi_version` - Display version information
- `chezmoi_doctor` - Run system diagnostics

#### Repository Operations (5 commands)
- `chezmoi_init` - Initialize chezmoi repository
- `chezmoi_update` - Update managed files from source
- `chezmoi_git` - Execute git commands in working tree
- `chezmoi_source_path` - Get source path for targets
- `chezmoi_target_path` - Get target path for sources

#### Utility Commands (9 commands)
- `chezmoi_archive` - Create archives of target state
- `chezmoi_completion` - Generate shell completion scripts
- `chezmoi_decrypt` - Decrypt files
- `chezmoi_encrypt` - Encrypt files
- `chezmoi_execute_template` - Execute templates for testing
- `chezmoi_generate` - Generate completion scripts
- `chezmoi_help` - Display help information
- `chezmoi_merge` - Perform three-way merges

#### Encryption (2 commands)
- `chezmoi_age_encrypt` - Encrypt files using age
- `chezmoi_age_decrypt` - Decrypt files using age

### Response Format

All tools return standard MCP `CallToolResult` responses:

```json
{
  "content": [
    {
      "type": "text",
      "text": "{
        \"command\": \"chezmoi status\",
        \"exit_code\": 0,
        \"working_directory\": \"/home/user\",
        \"stdout\": \"...\",
        \"stderr\": \"\",
        \"parsed_output\": { ... },
        \"execution_time_ms\": 142
      }"
    }
  ]
}
```

The `text` content contains a JSON-formatted `ChezmoiResponse` with:
- `command`: The executed chezmoi command
- `exit_code`: Process exit code
- `working_directory`: Directory where command was executed
- `stdout`: Raw command output
- `stderr`: Error output if any
- `parsed_output`: Structured data when parsing is available
- `execution_time_ms`: Command execution duration

## Architecture

### Modernized Structure

```
├── src/
│   ├── index.ts              # Main entry point with signal handling
│   ├── server.ts             # McpServer implementation with tool registration
│   ├── types/
│   │   └── index.ts          # SDK types + domain-specific types only
│   ├── utils/
│   │   ├── executor.ts       # Command execution engine
│   │   ├── response.ts       # Response formatting utilities
│   │   └── tool-utils.ts     # Tool utility functions
│   ├── tools/                # Direct registration functions
│   │   ├── file-management.ts # File operations (7 commands)
│   │   ├── information.ts    # Information commands (6 commands)
│   │   ├── repository.ts     # Repository operations (5 commands)
│   │   ├── utility.ts        # Utility commands (9 commands)
│   │   └── encryption.ts     # Encryption commands (2 commands)
│   └── parsers/              # Domain-specific output parsers
│       ├── status.ts         # Status command output parser
│       ├── list.ts           # List command output parser
│       ├── config.ts         # Configuration output parser
│       └── data.ts           # Template data parser
├── tests/                    # Complete test suite
│   ├── unit/                 # Unit tests
│   └── integration/          # Integration tests
└── package.json              # Project configuration
```

### Key Technologies

- **MCP SDK**: `@modelcontextprotocol/sdk` for standard MCP server implementation
- **Zod**: Modern schema validation with TypeScript inference
- **Bun**: Fast JavaScript runtime and package manager
- **TypeScript**: Type-safe development

### Tool Registration Pattern

```typescript
// Modern SDK pattern - direct tool registration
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

## Configuration

The server uses chezmoi's default configuration. Ensure chezmoi is properly configured on your system before using the MCP server.

## Development

### Building

```bash
bun run build
```

### Development Mode

```bash
bun run server:dev
```

### Testing

Run the comprehensive test suite:

```bash
# Run all tests
bun test

# Run unit tests only
bun test:unit

# Run integration tests only  
bun test:integration

# Run tests in watch mode
bun test:watch

# Run tests with coverage
bun test:coverage

# Run tests with improved readability (for AI agents)
bun test:ai-agent
```

The test suite includes:
- **Unit tests** - Testing individual components and parsers
- **Integration tests** - End-to-end testing of MCP server functionality  
- **Schema compliance** - Validation of tool schemas
- **Security validation** - Testing command injection prevention
- **Error handling** - Comprehensive error scenario testing

### Adding New Tools

Follow the modern SDK pattern:

1. Add tool registration in appropriate category file (e.g., `src/tools/utility.ts`)
2. Use Zod schemas for parameter validation
3. Return `CallToolResult` from tool handlers
4. Use `executeChezmoiCommand()` utility for command execution

## Requirements

- Bun runtime
- chezmoi CLI installed and configured
- Node.js compatible environment

## Migration from Custom Architecture

This project was modernized from a custom architecture to use the official MCP SDK:

### Benefits of Modernization
- **60% fewer lines of code** - Eliminated custom abstractions
- **Better type safety** - Zod + TypeScript inference
- **SDK compliance** - Aligned with official MCP patterns  
- **Future-proof** - Automatic SDK updates and improvements
- **Maintainable** - Standard patterns, no custom protocols

### Removed Components
- Custom base classes and tool registries
- Custom JSON Schema validation system
- Custom response wrappers and type definitions
- Complex inheritance hierarchies

The new architecture is significantly cleaner, more maintainable, and follows MCP SDK best practices.