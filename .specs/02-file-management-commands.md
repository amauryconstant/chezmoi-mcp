# File Management Commands

## Requirements

Implement MCP tools for core chezmoi file management operations. These commands should allow LLMs to:

- Add files to chezmoi management (`add`)
- Apply changes to target files (`apply`)
- Edit managed files (`edit`)
- Show differences between source and target (`diff`)
- Stop managing files without deletion (`forget`)
- Permanently remove files from both source and destination (`destroy`)

Note: The `remove` command has been deprecated in favor of `forget` and `destroy` commands.

Each command should expose all CLI options as tool parameters and handle file paths correctly.

## Design

### Tool Implementation
- Each command becomes an MCP tool with descriptive name
- Tool parameters mirror chezmoi CLI options exactly
- File paths are validated and resolved relative to working directory
- Commands execute in appropriate chezmoi context

### Command Mapping and Detailed Parameters

#### `chezmoi_add`: Add files to management
**Description**: Add targets to the source state. If a target is already in the source state, its source state is replaced with its current state.

**Parameters**:
- `targets` (required): Array of target file/directory paths
- `autotemplate` (boolean): Automatically generate templates by replacing config variable values
- `create` (boolean): Add files that should exist, regardless of contents
- `encrypt` (boolean): Encrypt files using defined encryption method
- `exact` (boolean): Set `exact` attribute on added directories
- `follow` (boolean): Add symlink target instead of symlink
- `prompt` (boolean): Interactively prompt before adding each file
- `quiet` (boolean): Suppress warnings about ignored entries
- `secrets` (string): Control action when a secret is found (default: warning)
- `template` (boolean): Set `template` attribute on added files/symlinks
- `template_symlinks` (boolean): Create symlink templates for absolute paths
- `exclude` (array): Exclude specific target state entry types
- `force` (boolean): Add targets even if overwriting source template
- `include` (array): Include specific target state entry types
- `recursive` (boolean): Recurse into subdirectories (default: enabled)

#### `chezmoi_apply`: Apply changes to targets
**Description**: Ensure that targets are in the target state, updating them if necessary.

**Parameters**:
- `targets` (optional): Array of target file/directory paths (if empty, applies to all)
- `exclude` (array): Exclude specific target state entry types
- `include` (array): Include specific target state entry types (default: all)
- `init` (boolean): Regenerates and reloads config file from template before computing target state
- `parent_dirs` (boolean): Executes command on target and all parent directories
- `recursive` (boolean): Recurse into subdirectories (default: enabled)
- `source_path` (boolean): Specifies targets by source path instead of target path

#### `chezmoi_edit`: Edit managed files
**Description**: Edit the source state of targets, which must be files or symlinks. If no targets are given then the working tree of the source directory is opened.

**Parameters**:
- `targets` (optional): Array of target file/symlink paths
- `apply` (boolean): Apply target immediately after editing
- `hardlink` (boolean): Invoke editor with hard link to source file (default: true)
- `watch` (boolean): Automatically apply changes when files are saved
- `exclude` (array): Exclude specific target state entry types
- `include` (array): Include specific target state entry types
- `init` (boolean): Regenerate and reload config file from template

#### `chezmoi_diff`: Show file differences
**Description**: Print the difference between the target state and the destination state for targets.

**Parameters**:
- `targets` (optional): Array of target file/directory paths (if empty, shows all)
- `pager` (string): Specify a pager for output
- `reverse` (boolean): Reverse the diff direction
- `script_contents` (boolean): Show script contents (default: true)
- `exclude` (array): Exclude specific target state entry types
- `include` (array): Include specific target state entry types
- `init` (boolean): Regenerate config file before computing target state
- `parent_dirs` (boolean): Execute command on target and parent directories
- `recursive` (boolean): Recurse into subdirectories

#### `chezmoi_forget`: Stop managing files
**Description**: Remove targets from the source state, i.e. stop managing them.

**Parameters**:
- `targets` (required): Array of target file/directory paths to stop managing

**Requirements**:
- Targets must already have entries in the source state
- Cannot be external files/directories
- Multiple targets can be specified

#### `chezmoi_destroy`: Permanently remove files
**Description**: Permanently removes files both from your home directory and chezmoi's source directory.

**Parameters**:
- `targets` (required): Array of target file/directory paths to destroy
- `force` (boolean): Destroy files without prompting for confirmation
- `recursive` (boolean): Recursively destroy files in subdirectories

**Important Warnings**:
- Only use if you have a separate backup of your home and source directories
- For stopping file management, use `forget` instead
- For removing all chezmoi traces, use `purge` instead
- Removes target from source state, destination directory, and chezmoi's state tracking

### Special Considerations
- **Encrypted files**: Edit command handles decryption to temporary directory
- **Templates**: Preserve `.tmpl` extension for syntax highlighting
- **Path resolution**: Support both target paths and source paths
- **Prompting**: Handle interactive prompts appropriately
- **Destructive operations**: Forget and destroy commands require careful handling

## Tasks

1. **Implement add command tool**
   - Create tool definition with comprehensive parameter schema
   - Handle all flags: autotemplate, create, encrypt, exact, follow, prompt, quiet, secrets, template, template_symlinks
   - Support exclude/include arrays and recursive operations
   - Implement file path resolution and validation
   - Handle force flag for overwriting source templates

2. **Implement apply command tool**
   - Create tool with optional targets array parameter
   - Support exclude/include arrays and recursive operations
   - Implement init flag for config regeneration
   - Handle parent_dirs and source_path flags
   - Add dry-run and verbose support through common flags

3. **Implement edit command tool**
   - Create tool with optional targets array parameter
   - Support apply, hardlink, and watch flags
   - Handle encrypted file decryption to temporary directory
   - Support exclude/include arrays and init flag
   - Preserve .tmpl extension for syntax highlighting

4. **Implement diff command tool**
   - Create tool with optional targets array parameter
   - Support pager, reverse, and script_contents flags
   - Handle exclude/include arrays and recursive operations
   - Parse diff output for structured response
   - Support parent_dirs and init flags

5. **Implement forget command tool**
   - Create tool with required targets array parameter
   - Validate targets exist in source state
   - Handle multiple targets
   - Prevent operation on external files/directories

6. **Implement destroy command tool**
   - Create tool with required targets array parameter
   - Support force flag for confirmation bypass
   - Handle recursive flag for subdirectories
   - Add safety warnings and validation
   - Implement destructive operation safeguards

7. **Add comprehensive parameter validation**
   - Validate file paths exist and are accessible
   - Resolve relative paths correctly
   - Handle special chezmoi path formats (source vs target paths)
   - Validate array parameters (exclude/include types)
   - Implement parameter type checking and conversion

8. **Add output parsing utilities**
   - Create parsers for structured responses
   - Handle encrypted file operations
   - Parse template-related outputs
   - Add fallback to raw output when parsing fails