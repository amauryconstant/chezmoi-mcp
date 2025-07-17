# Information Commands

## Requirements

Implement MCP tools for chezmoi information and status commands. These commands should provide LLMs with:

- Current file management status (`status`)
- List of managed files (`list`)
- Configuration viewing (`cat-config`)
- Source and target path resolution (`source-path`, `target-path`)
- System diagnostics (`doctor`)

These commands primarily read state and should include structured parsing of output.

## Design

### Tool Implementation
- Information commands return structured data when possible
- Status and list commands parse output into arrays/objects
- Configuration commands return formatted config data
- Path commands resolve and validate paths

### Command Mapping and Detailed Parameters

#### `chezmoi_status`: Show file management status
**Description**: Print the status of the files and scripts managed by chezmoi in a format similar to git status.

**Parameters**:
- `exclude` (array): Exclude specific target state entry types
- `include` (array): Include specific target state entry types
- `init` (boolean): Regenerate config file before computing target state
- `parent_dirs` (boolean): Execute on target and parent directories
- `path_style` (string): Control path display style
- `recursive` (boolean): Recurse into subdirectories (default: enabled)

**Output Format**: Two-column status format where:
- **First Column** (differences from last written state):
  - ` ` (space): No change
  - `A`: Added
  - `D`: Deleted
  - `M`: Modified
- **Second Column** (differences from actual to target state):
  - ` ` (space): No change
  - `A`: Entry will be created
  - `D`: Entry will be deleted
  - `M`: Entry will be modified
  - `R`: Script will be run

#### `chezmoi_list`: List managed files
**Description**: List all managed files in the source state.

**Parameters**:
- `exclude` (array): Exclude specific target state entry types
- `include` (array): Include specific target state entry types
- `init` (boolean): Regenerate config file before computing target state
- `parent_dirs` (boolean): Execute on target and parent directories
- `path_style` (string): Control path display style
- `recursive` (boolean): Recurse into subdirectories (default: enabled)

#### `chezmoi_cat_config`: View configuration
**Description**: Print the configuration file contents.

**Parameters**:
- `format` (string): Output format (json, yaml, toml)

#### `chezmoi_source_path`: Get source path for file
**Description**: Print the source path of each target.

**Parameters**:
- `targets` (required): Array of target file paths

#### `chezmoi_target_path`: Get target path for file
**Description**: Print the target path of each target.

**Parameters**:
- `targets` (required): Array of source file paths

#### `chezmoi_doctor`: Run system diagnostics
**Description**: Check for potential problems and suggest fixes.

**Parameters**:
- None (command runs comprehensive diagnostics)

### Output Parsing Strategy
- **Status**: Parse two-column output into structured objects with file paths and change types
- **List**: Parse file listing into structured array with file metadata
- **Config**: Parse YAML/JSON/TOML config into structured object
- **Paths**: Return resolved absolute paths as strings
- **Doctor**: Parse diagnostic output into categorized issues with severity levels

## Tasks

1. **Implement status command tool**
   - Create tool with comprehensive parameter schema
   - Support exclude/include arrays and recursive operations
   - Handle init, parent_dirs, and path_style flags
   - Parse two-column status output into structured format
   - Handle different status symbols (M, A, D, etc.) for both columns
   - Create structured response with file paths and change types

2. **Implement list command tool**
   - Create tool with filtering and formatting options
   - Support exclude/include arrays and recursive operations
   - Handle init, parent_dirs, and path_style flags
   - Parse file listing into structured array with metadata
   - Support different list formats and entry types

3. **Implement cat-config command tool**
   - Create tool with optional format parameter
   - Support different output formats (json, yaml, toml)
   - Parse config output into structured object
   - Handle different config file formats
   - Validate configuration data structure

4. **Implement source-path command tool**
   - Create tool with required targets array parameter
   - Validate target file arguments exist
   - Return absolute resolved source paths
   - Handle path resolution errors gracefully

5. **Implement target-path command tool**
   - Create tool with required targets array parameter
   - Validate source file arguments exist
   - Return absolute resolved target paths
   - Handle path resolution errors gracefully

6. **Implement doctor command tool**
   - Create diagnostic tool with no parameters
   - Parse doctor output into structured report
   - Categorize issues by severity levels
   - Provide actionable diagnostic information
   - Handle comprehensive system checks

7. **Add comprehensive output parsing utilities**
   - Create parsers for two-column status format
   - Handle file listing with different entry types
   - Parse configuration formats (YAML, JSON, TOML)
   - Create path resolution utilities
   - Parse diagnostic output with severity categorization
   - Handle edge cases in output parsing
   - Add fallback to raw output when parsing fails