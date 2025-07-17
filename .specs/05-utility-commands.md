# Utility Commands

## Requirements

Implement MCP tools for chezmoi utility and advanced operations. These commands should provide LLMs with:

- Shell completion generation (`completion`)
- Encryption/decryption operations (`encrypt`, `decrypt`)
- File generation (`generate`)
- Merge conflict resolution (`merge`)
- Secret management (`secret`)
- Directory navigation (`cd`)

These commands provide advanced functionality and system integration.

## Design

### Tool Implementation
- Utility commands often have specialized output formats
- Encryption commands handle sensitive data
- Generation commands create new files
- Merge commands resolve conflicts interactively

### Command Mapping and Detailed Parameters

#### `chezmoi_completion`: Generate shell completion
**Description**: Generate shell completion code for the specified shell.

**Parameters**:
- `shell` (required): Shell type (bash, fish, powershell, zsh)
- `output` (optional): Output file path (defaults to stdout)

**Supported Shells**:
- `bash`: Bash shell completion
- `fish`: Fish shell completion
- `powershell`: PowerShell completion
- `zsh`: Zsh shell completion

**Example Output Paths**:
- Fish: `~/.config/fish/completions/chezmoi.fish`
- Bash: `/etc/bash_completion.d/chezmoi`
- Zsh: `/usr/share/zsh/site-functions/_chezmoi`

#### `chezmoi_encrypt`: Encrypt files
**Description**: Encrypt files using chezmoi's configured encryption. If no files are given, encrypt the standard input.

**Parameters**:
- `files` (optional): Array of file paths to encrypt
- `output` (optional): Output file path (defaults to stdout)
- `stdin` (boolean): Read from standard input if no files specified

**Behavior**:
- Encrypts using pre-configured encryption method
- Outputs encrypted content to stdout or specified file
- Supports multiple files or stdin input
- Depends on chezmoi's encryption configuration

#### `chezmoi_decrypt`: Decrypt files
**Description**: Decrypt files using chezmoi's configured encryption. If no files are given, decrypt the standard input.

**Parameters**:
- `files` (optional): Array of encrypted file paths to decrypt
- `output` (optional): Output file path (defaults to stdout)
- `stdin` (boolean): Read from standard input if no files specified

**Behavior**:
- Decrypts using pre-configured decryption method
- Outputs decrypted content to stdout or specified file
- Supports multiple files or stdin input
- Requires encryption to be pre-configured

#### `chezmoi_generate`: Generate files
**Description**: Generate files from templates or configurations.

**Parameters**:
- `template` (required): Template name or path
- `output` (optional): Output file path
- `variables` (object): Template variables to use

#### `chezmoi_merge`: Resolve merge conflicts
**Description**: Resolve merge conflicts interactively.

**Parameters**:
- `targets` (optional): Array of target paths with conflicts
- `strategy` (string): Merge strategy (auto, manual, theirs, ours)

#### `chezmoi_secret`: Manage secrets
**Description**: Manage secrets integration with various providers.

**Parameters**:
- `provider` (string): Secret provider (e.g., keyring, pass, vault)
- `action` (string): Action to perform (get, set, delete)
- `key` (string): Secret key identifier
- `value` (string): Secret value (for set operations)

#### `chezmoi_cd`: Change to source directory
**Description**: Return the path to chezmoi's source directory.

**Parameters**:
- None (command returns source directory path)

### Security Considerations
- **Encryption/Decryption**: Handle sensitive data with appropriate memory management
- **Secret Management**: Validate secret provider configurations
- **File Generation**: Validate template paths and variables
- **Output Handling**: Secure handling of encrypted content in stdout/files

## Tasks

1. **Implement completion command tool**
   - Create tool with required shell parameter
   - Support all shell types: bash, fish, powershell, zsh
   - Handle optional output parameter for file writing
   - Generate shell-specific completion scripts
   - Support different shell configuration directory patterns
   - Validate shell type and output path

2. **Implement encrypt command tool**
   - Create tool with optional files array parameter
   - Support optional output parameter for file writing
   - Handle stdin flag for standard input processing
   - Support multiple file encryption
   - Handle chezmoi's pre-configured encryption methods
   - Secure handling of sensitive data in memory

3. **Implement decrypt command tool**
   - Create tool with optional files array parameter
   - Support optional output parameter for file writing
   - Handle stdin flag for standard input processing
   - Support multiple file decryption
   - Handle chezmoi's pre-configured decryption methods
   - Secure handling of decrypted content

4. **Implement generate command tool**
   - Create tool with required template parameter
   - Support optional output parameter
   - Handle variables object for template substitution
   - Support different template formats and engines
   - Validate template paths and variable types
   - Handle template generation errors gracefully

5. **Implement merge command tool**
   - Create tool with optional targets array parameter
   - Support strategy parameter for merge resolution
   - Handle different merge strategies (auto, manual, theirs, ours)
   - Support interactive merge resolution
   - Handle merge conflict detection and resolution
   - Provide structured conflict information

6. **Implement secret command tool**
   - Create tool with comprehensive parameter schema
   - Support provider, action, key, and value parameters
   - Handle different secret providers (keyring, pass, vault)
   - Support secret actions: get, set, delete
   - Validate secret provider configurations
   - Secure handling of secret values

7. **Implement cd command tool**
   - Create tool with no parameters
   - Return chezmoi source directory path
   - Handle directory validation and existence checks
   - Provide absolute path resolution
   - Handle cases where source directory doesn't exist

8. **Add comprehensive security safeguards**
   - Validate sensitive operations before execution
   - Add warnings for destructive commands
   - Implement secure memory handling for encryption/secrets
   - Add access controls for sensitive operations
   - Handle encryption key validation
   - Secure handling of stdout/stderr for sensitive commands
   - Add audit logging for security-sensitive operations