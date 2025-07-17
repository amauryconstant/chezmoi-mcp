# Chezmoi MCP Server

A Model Context Protocol (MCP) server that provides structured access to all chezmoi CLI commands for LLM clients.

## Overview

This MCP server exposes the complete chezmoi CLI through structured tool interfaces, allowing LLM clients to manage dotfiles, templates, and configurations programmatically. The server handles command execution, parameter validation, output parsing, and error handling.

## Features

- **Complete chezmoi CLI coverage** - All commands from [chezmoi.io/reference/commands](https://www.chezmoi.io/reference/commands/)
- **Structured responses** - JSON-formatted output with parsed data when applicable
- **Parameter validation** - Schema-based validation for all command parameters
- **Security controls** - Command validation to prevent dangerous operations
- **Error handling** - Comprehensive error reporting with structured responses
- **Timeout management** - Configurable command execution timeouts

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

The server provides tools organized into four categories:

#### File Management
- `chezmoi_add` - Add files to chezmoi management
- `chezmoi_apply` - Apply changes to target files
- `chezmoi_edit` - Edit managed files
- `chezmoi_diff` - Show file differences
- `chezmoi_forget` - Stop managing files without deletion
- `chezmoi_destroy` - Permanently remove files from both source and destination

#### Information & Status
- `chezmoi_status` - Show file management status
- `chezmoi_list` - List managed files
- `chezmoi_cat_config` - View configuration
- `chezmoi_source_path` - Get source path for target files
- `chezmoi_target_path` - Get target path for source files
- `chezmoi_doctor` - Run system diagnostics

#### Repository Operations
- `chezmoi_init` - Initialize chezmoi repository
- `chezmoi_update` - Update managed files from source
- `chezmoi_git` - Execute git commands in the working tree
- `chezmoi_import` - Import external files into chezmoi management
- `chezmoi_state` - Manage chezmoi internal state

#### Utility Commands
- `chezmoi_completion` - Generate shell completion code
- `chezmoi_encrypt` - Encrypt files using chezmoi's configured encryption
- `chezmoi_decrypt` - Decrypt files using chezmoi's configured encryption
- `chezmoi_generate` - Generate files from templates
- `chezmoi_merge` - Resolve merge conflicts
- `chezmoi_secret` - Manage secrets with various providers
- `chezmoi_cd` - Get chezmoi source directory path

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
│   ├── index.ts              # Main entry point
│   ├── server.ts             # MCP server implementation
│   ├── types/                # TypeScript interfaces
│   ├── utils/                # Utilities (executor, validator, formatter)
│   ├── tools/                # Tool implementations
│   └── parsers/              # Output parsers
├── package.json              # Project configuration
├── tsconfig.json             # TypeScript configuration
└── bun.lock                  # Dependency lock file
```

### Building

```bash
bun run build
```

### Development Mode

```bash
bun run dev
```

## Requirements

- Bun runtime
- chezmoi CLI installed and configured
- Node.js compatible environment