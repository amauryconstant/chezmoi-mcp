# Chezmoi MCP Server

A Model Context Protocol (MCP) server that provides structured access to all chezmoi CLI commands for LLM clients.

## Overview

This MCP server exposes the complete chezmoi CLI through structured tool interfaces, allowing LLM clients to manage dotfiles, templates, and configurations programmatically. The server handles command execution, parameter validation, output parsing, and error handling.

## Features

- **Complete chezmoi CLI coverage** - 52 commands covering 100% of chezmoi functionality
- **Structured responses** - JSON-formatted output with parsed data when applicable
- **Parameter validation** - JSON Schema Draft 2020-12 validation for all command parameters
- **Security controls** - Command validation to prevent dangerous operations
- **Error handling** - Comprehensive error reporting with structured responses
- **Timeout management** - Configurable command execution timeouts
- **Full test coverage** - Comprehensive unit and integration testing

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

The server provides 52 tools organized into five categories:

#### File Management (12 commands)
- `chezmoi_add` - Add files to chezmoi management
- `chezmoi_apply` - Apply changes to target files
- `chezmoi_edit` - Edit managed files
- `chezmoi_diff` - Show file differences
- `chezmoi_forget` - Stop managing files without deletion
- `chezmoi_destroy` - Permanently remove files from both source and destination
- `chezmoi_chattr` - Change file attributes and types
- `chezmoi_re_add` - Re-add modified files preserving attributes
- `chezmoi_manage` - Alternative to add command for starting file management
- `chezmoi_unmanage` - Stop managing files (alternative to forget)
- `chezmoi_rm` - Remove files from management and target locations
- `chezmoi_edit_config_template` - Edit the configuration template

#### Information & Status (17 commands)
- `chezmoi_status` - Show file management status
- `chezmoi_list` - List managed files
- `chezmoi_cat_config` - View configuration
- `chezmoi_source_path` - Get source path for target files
- `chezmoi_target_path` - Get target path for source files
- `chezmoi_doctor` - Run system diagnostics
- `chezmoi_cat` - Display the contents of managed targets to stdout
- `chezmoi_data` - Output the computed template data
- `chezmoi_verify` - Verify that targets match their target state
- `chezmoi_managed` - List all managed entries in the destination directory
- `chezmoi_unmanaged` - List files not managed by chezmoi
- `chezmoi_ignored` - List entries that are ignored by chezmoi
- `chezmoi_dump` - Display target state in JSON/YAML format
- `chezmoi_dump_config` - Output configuration details for debugging
- `chezmoi_help` - Display help information for commands
- `chezmoi_license` - Display license information
- `chezmoi_version` - Display version and build information

#### Repository Operations (6 commands)
- `chezmoi_init` - Initialize chezmoi repository
- `chezmoi_update` - Update managed files from source
- `chezmoi_git` - Execute git commands in the working tree
- `chezmoi_import` - Import external files into chezmoi management
- `chezmoi_state` - Manage chezmoi internal state
- `chezmoi_purge` - Remove chezmoi's configuration, state, and source directory

#### Utility Commands (15 commands)
- `chezmoi_completion` - Generate shell completion code
- `chezmoi_encrypt` - Encrypt files using chezmoi's configured encryption
- `chezmoi_decrypt` - Decrypt files using chezmoi's configured encryption
- `chezmoi_generate` - Generate files from templates
- `chezmoi_merge` - Resolve merge conflicts
- `chezmoi_secret` - Manage secrets with various providers
- `chezmoi_cd` - Get chezmoi source directory path
- `chezmoi_execute_template` - Execute templates for testing and debugging
- `chezmoi_merge_all` - Perform three-way merges for all files with mismatches
- `chezmoi_archive` - Create archives (tar/zip) of target state
- `chezmoi_upgrade` - Upgrade chezmoi binary to latest version
- `chezmoi_edit_config` - Edit the configuration file
- `chezmoi_completion_powershell` - Generate PowerShell shell completion script
- `chezmoi_completion_fish` - Generate Fish shell completion script
- `chezmoi_completion_zsh` - Generate Zsh shell completion script

#### Encryption (2 commands)
- `chezmoi_age_encrypt` - Encrypt files using age encryption
- `chezmoi_age_decrypt` - Decrypt files using age encryption

### Response Format

All tools return responses in the following structure:

```json
{
  "command": "chezmoi status",
  "exit_code": 0,
  "working_directory": "/home/user",
  "stdout": "...",
  "stderr": "...",
  "parsed_output": { ... },
  "execution_time_ms": 142
}
```

- `command`: The executed chezmoi command
- `exit_code`: Process exit code
- `working_directory`: Directory where command was executed
- `stdout`: Raw command output
- `stderr`: Error output if any
- `parsed_output`: Structured data when parsing is available
- `execution_time_ms`: Command execution duration

## Configuration

The server uses chezmoi's default configuration. Ensure chezmoi is properly configured on your system before using the MCP server.

## Development

### Project Structure

```
├── src/
│   ├── index.ts              # Main entry point with signal handling
│   ├── server.ts             # MCP server implementation
│   ├── types/                # TypeScript interfaces and types
│   ├── utils/                # Utilities (executor, validator, formatter)
│   ├── tools/                # Tool implementations
│   │   ├── base.ts           # Base tool class
│   │   ├── registry.ts       # Tool registration system
│   │   ├── file-management.ts # File operations (12 commands)
│   │   ├── information.ts    # Information commands (17 commands)
│   │   ├── repository.ts     # Repository operations (6 commands)
│   │   ├── utility.ts        # Utility commands (15 commands)
│   │   └── encryption.ts     # Encryption commands (2 commands)
│   └── parsers/              # Output parsers
├── tests/                    # Test suite
│   ├── unit/                 # Unit tests
│   └── integration/          # Integration tests
├── package.json              # Project configuration
├── tsconfig.json             # TypeScript configuration
├── bun.lock                  # Dependency lock file
└── CLAUDE.md                 # Project instructions for Claude Code
```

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
bun test:ai-agent

# Run unit tests only
bun test:unit

# Run integration tests only  
bun test:integration

# Run tests in watch mode
bun test:watch

# Run tests with coverage
bun test:coverage
```

The test suite includes:
- **Unit tests** - Testing individual components and parsers
- **Integration tests** - End-to-end testing of MCP server functionality  
- **Schema compliance** - Validation of all 52 tool schemas
- **Security validation** - Testing command injection prevention
- **Error handling** - Comprehensive error scenario testing

## Requirements

- Bun runtime
- chezmoi CLI installed and configured
- Node.js compatible environment