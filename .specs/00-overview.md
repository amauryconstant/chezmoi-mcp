# Chezmoi MCP Server - Implementation Overview

## Project Goal

Create an MCP (Model Context Protocol) server that exposes all chezmoi CLI commands to any LLM client, enabling intelligent dotfile management through natural language interaction.

## Architecture

### Core Components

1. **MCP Server Foundation** (`01-mcp-server-foundation.md`)
   - Base server implementation using `@modelcontextprotocol/sdk`
   - Command execution engine
   - Structured response formatting

2. **File Management Commands** (`02-file-management-commands.md`)
   - Core file operations: add, remove, apply, edit, diff
   - File path handling and validation

3. **Information Commands** (`03-information-commands.md`)
   - Status, list, configuration, and diagnostic tools
   - Output parsing for structured responses

4. **Repository Commands** (`04-repository-commands.md`)
   - Repository lifecycle: init, update, git integration
   - State management and import operations

5. **Utility Commands** (`05-utility-commands.md`)
   - Advanced features: encryption, generation, secrets
   - System integration and completion

## Implementation Strategy

### Phase 1: Foundation
- Set up MCP server foundation
- Implement command execution engine
- Create basic tool registry

### Phase 2: Core Commands
- Implement file management commands
- Add information commands
- Basic output parsing

### Phase 3: Advanced Features
- Repository management commands
- Utility and security commands
- Enhanced error handling

## Design Principles

1. **Naive Implementation First** - Focus on happy path, let chezmoi handle defaults
2. **Preserve CLI Behavior** - Don't interfere with chezmoi's context management
3. **Structured Output** - Return both raw output and parsed data when possible
4. **Security Awareness** - Handle sensitive operations carefully
5. **Extensible Design** - Allow easy addition of new commands and features

## Response Format

All commands return structured responses:
```typescript
interface ChezmoiResponse {
  command: string;
  exit_code: number;
  working_directory: string;
  stdout: string;
  stderr: string;
  parsed_output?: any;
}
```

## Development Order

1. MCP Server Foundation
2. File Management Commands
3. Information Commands
4. Repository Commands
5. Utility Commands

Each feature follows the Requirements → Design → Tasks structure for clear implementation guidance.