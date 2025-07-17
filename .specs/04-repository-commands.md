# Repository Commands

## Requirements

Implement MCP tools for chezmoi repository management operations. These commands should allow LLMs to:

- Initialize chezmoi repository (`init`)
- Update managed files from source (`update`)
- Interact with git repository (`git`)
- Import external files (`import`)
- Handle repository state (`state`)

These commands manage the chezmoi repository lifecycle and git integration.

## Design

### Tool Implementation
- Repository commands may require interactive input handling
- Git commands should pass through git arguments
- State commands manage chezmoi's internal state
- Import commands handle external file integration

### Command Mapping and Detailed Parameters

#### `chezmoi_init`: Initialize chezmoi repository
**Description**: Setup the source directory, generate the config file, and optionally update the destination directory to match the target state.

**Parameters**:
- `repo` (optional): Repository URL or shorthand (user, user/repo, etc.)
- `apply` (boolean): Run `chezmoi apply` after setup
- `branch` (string): Specify a specific branch to checkout
- `purge` (boolean): Remove source and config directories after applying
- `one_shot` (boolean): Install dotfiles and remove all chezmoi traces
- `ssh` (boolean): Use SSH instead of HTTPS for repository URL
- `guess_repo_url` (boolean): Enable repository URL guessing (default: true)

**Repository URL Patterns Supported**:
- `user` → `https://github.com/user/dotfiles.git`
- `user/repo` → `https://github.com/user/repo.git`
- `codeberg.org/user` → `https://codeberg.org/user/dotfiles.git`
- Full URLs supported for GitHub, sr.ht, and other Git hosting platforms

**Configuration File Support**: JSON, JSONC, TOML, YAML formats

#### `chezmoi_update`: Update managed files
**Description**: Pull changes from the source repo and apply any changes.

**Parameters**:
- `apply` (boolean): Apply changes after pulling (default: true)
- `recurse_submodules` (boolean): Update submodules recursively (default: true)
- `exclude` (array): Exclude specific target state entry types
- `include` (array): Include specific target state entry types
- `init` (boolean): Regenerate and reload config file
- `parent_dirs` (boolean): Execute on target and parent directories
- `recursive` (boolean): Recurse into subdirectories (default: enabled)

**Behavior**:
- If `update.command` is configured, runs that command in working tree
- Otherwise, runs `git pull --autostash --rebase`
- Uses builtin git if `useBuiltinGit` is true or git not in PATH

#### `chezmoi_git`: Execute git commands
**Description**: Run git commands in the working tree (typically the source directory).

**Parameters**:
- `args` (required): Array of git command arguments
- `use_builtin_git` (boolean): Use chezmoi's builtin git implementation

**Special Handling**:
- Flags in arguments must come after `--` to prevent chezmoi misinterpretation
- Commands execute in chezmoi source directory context
- Supports all standard git operations

**Examples**:
- `args: ["add", "."]` → `chezmoi git add .`
- `args: ["--", "commit", "-m", "message"]` → `chezmoi git -- commit -m "message"`

#### `chezmoi_import`: Import external files
**Description**: Import files from external sources into chezmoi management.

**Parameters**:
- `source` (required): Source file or directory path
- `destination` (optional): Destination path in chezmoi
- `strip_components` (number): Number of path components to strip
- `exact` (boolean): Set exact attribute on imported directories
- `remove_destination` (boolean): Remove destination before importing

#### `chezmoi_state`: Manage chezmoi state
**Description**: Manage chezmoi's internal state database.

**Parameters**:
- `action` (required): State action (dump, reset, migrate)
- `bucket` (string): Specific state bucket to operate on
- `key` (string): Specific state key to operate on

### Interactive Handling Strategy
- **Init prompts**: Accept repository URL as parameter to avoid interactive prompts
- **Authentication**: Support SSH keys and HTTPS authentication
- **Conflict resolution**: Handle merge conflicts during updates
- **Default values**: Provide sensible defaults for common scenarios

## Tasks

1. **Implement init command tool**
   - Create tool with comprehensive parameter schema
   - Handle optional repo parameter with URL pattern support
   - Support apply, branch, purge, one_shot, and ssh flags
   - Handle guess_repo_url flag for automatic URL expansion
   - Support multiple repository URL patterns (GitHub, sr.ht, etc.)
   - Handle different initialization modes and configuration file formats
   - Manage interactive prompts for repository setup

2. **Implement update command tool**
   - Create tool with comprehensive parameter schema
   - Support apply and recurse_submodules flags (both default true)
   - Handle exclude/include arrays and recursive operations
   - Support init, parent_dirs flags
   - Handle update conflicts and merge strategies
   - Support custom update commands via configuration
   - Handle builtin git vs system git selection

3. **Implement git command tool**
   - Create tool with required args array parameter
   - Support optional use_builtin_git flag
   - Handle git flag separation with '--' syntax
   - Execute git commands in chezmoi source directory context
   - Support all standard git operations
   - Handle git authentication and credentials
   - Provide proper error handling for git failures

4. **Implement import command tool**
   - Create tool with required source parameter
   - Support optional destination parameter
   - Handle strip_components, exact, and remove_destination flags
   - Support different import modes and file types
   - Handle external file integration
   - Validate import sources and destinations

5. **Implement state command tool**
   - Create tool with required action parameter
   - Support optional bucket and key parameters
   - Handle state actions: dump, reset, migrate
   - Manage chezmoi's internal state database
   - Support state bucket and key operations
   - Handle state migration scenarios

6. **Add comprehensive repository validation**
   - Validate chezmoi repository exists and is properly initialized
   - Check git repository status and connectivity
   - Handle repository initialization requirements
   - Validate repository URLs and access permissions
   - Support SSH key and HTTPS authentication
   - Handle repository conflicts and merge scenarios

7. **Add interactive handling utilities**
   - Handle repository URL prompts with parameter overrides
   - Support authentication workflows
   - Handle conflict resolution during updates
   - Provide sensible defaults for common scenarios
   - Manage timeout and error handling for interactive operations