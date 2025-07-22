import { BaseTool } from './base.js';
import { StatusParser } from '../parsers/status.js';
import { ListParser } from '../parsers/list.js';
import { ConfigParser } from '../parsers/config.js';
import { DataParser } from '../parsers/data.js';
import type { ToolHandler, ExecutionContext } from '../types/index.js';

export class InformationTools extends BaseTool {
  getTools(): ToolHandler[] {
    return [
      this.createStatusTool(),
      this.createListTool(),
      this.createCatConfigTool(),
      this.createSourcePathTool(),
      this.createTargetPathTool(),
      this.createDoctorTool(),
      this.createCatTool(),
      this.createDataTool(),
      this.createVerifyTool(),
      this.createManagedTool(),
      this.createUnmanagedTool(),
      this.createIgnoredTool(),
      this.createDumpTool(),
      this.createDumpConfigTool(),
      this.createHelpTool(),
      this.createLicenseTool(),
      this.createVersionTool()
    ];
  }

  private createStatusTool(): ToolHandler {
    const schema = {
      path_style: {
        type: 'string',
        description: 'Control path display style'
      },
      ...this.getCommonSchema()
    };

    return this.createToolHandler(
      'chezmoi_status',
      'Show file management status',
      schema,
      async (args, context) => {

        const baseArgs = ['status'];
        const flagMapping = {
          path_style: '--path-style',
          ...this.getCommonMapping()
        };

        const commandArgs = this.buildArgs(baseArgs, args, flagMapping);

        return this.executeCommandWithParsing(
          commandArgs,
          StatusParser.parseStatus,
          context
        );
      }
    );
  }

  private createListTool(): ToolHandler {
    const schema = {
      path_style: {
        type: 'string',
        description: 'Control path display style'
      },
      ...this.getCommonSchema()
    };

    return this.createToolHandler(
      'chezmoi_list',
      'List managed files',
      schema,
      async (args, context) => {

        const baseArgs = ['list'];
        const flagMapping = {
          path_style: '--path-style',
          ...this.getCommonMapping()
        };

        const commandArgs = this.buildArgs(baseArgs, args, flagMapping);

        return this.executeCommandWithParsing(
          commandArgs,
          ListParser.parseList,
          context
        );
      }
    );
  }

  private createCatConfigTool(): ToolHandler {
    const schema = {
      format: {
        type: 'string',
        enum: ['json', 'yaml', 'toml'],
        description: 'Output format'
      }
    };

    return this.createToolHandler(
      'chezmoi_cat_config',
      'View configuration',
      schema,
      async (args, context) => {

        const baseArgs = ['cat-config'];
        const flagMapping = {
          format: '--format'
        };

        const commandArgs = this.buildArgs(baseArgs, args, flagMapping);

        return this.executeCommandWithParsing(
          commandArgs,
          (output) => ConfigParser.parseConfig(output, args.format || 'json'),
          context
        );
      }
    );
  }

  private createSourcePathTool(): ToolHandler {
    const schema = {
      targets: {
        type: 'array',
        items: { type: 'string' },
        required: true,
        description: 'Array of target file paths'
      }
    };

    return this.createToolHandler(
      'chezmoi_source_path',
      'Get source path for target files',
      schema,
      async (args, context) => {

        const commandArgs = ['source-path', ...args.targets];

        return this.executeCommandWithParsing(
          commandArgs,
          (output) => {
            const lines = output.trim().split('\n').filter(line => line.trim() !== '');
            return lines.map((line, index) => ({
              target: args.targets[index],
              source: line.trim()
            }));
          },
          context
        );
      }
    );
  }

  private createTargetPathTool(): ToolHandler {
    const schema = {
      targets: {
        type: 'array',
        items: { type: 'string' },
        required: true,
        description: 'Array of source file paths'
      }
    };

    return this.createToolHandler(
      'chezmoi_target_path',
      'Get target path for source files',
      schema,
      async (args, context) => {

        const commandArgs = ['target-path', ...args.targets];

        return this.executeCommandWithParsing(
          commandArgs,
          (output) => {
            const lines = output.trim().split('\n').filter(line => line.trim() !== '');
            return lines.map((line, index) => ({
              source: args.targets[index],
              target: line.trim()
            }));
          },
          context
        );
      }
    );
  }

  private createDoctorTool(): ToolHandler {
    const schema = {};

    return this.createToolHandler(
      'chezmoi_doctor',
      'Run system diagnostics',
      schema,
      async (args, context) => {
        const commandArgs = ['doctor'];

        return this.executeCommandWithParsing(
          commandArgs,
          (output) => {
            const lines = output.trim().split('\n');
            const diagnostics = {
              checks: [] as Array<{
                name: string;
                status: 'ok' | 'warning' | 'error';
                message: string;
              }>,
              summary: {
                total: 0,
                ok: 0,
                warnings: 0,
                errors: 0
              }
            };

            for (const line of lines) {
              const trimmed = line.trim();
              if (!trimmed) continue;

              let status: 'ok' | 'warning' | 'error' = 'ok';
              let message = trimmed;

              if (trimmed.toLowerCase().includes('warning')) {
                status = 'warning';
                diagnostics.summary.warnings++;
              } else if (trimmed.toLowerCase().includes('error')) {
                status = 'error';
                diagnostics.summary.errors++;
              } else {
                diagnostics.summary.ok++;
              }

              diagnostics.checks.push({
                name: `Check ${diagnostics.checks.length + 1}`,
                status,
                message
              });
            }

            diagnostics.summary.total = diagnostics.checks.length;
            return diagnostics;
          },
          context
        );
      }
    );
  }

  private createCatTool(): ToolHandler {
    const schema = {
      targets: {
        type: 'array',
        items: { type: 'string' },
        required: true,
        description: 'Array of target file/directory/script/symlink paths to display'
      }
    };

    return this.createToolHandler(
      'chezmoi_cat',
      'Display the contents of managed targets to stdout',
      schema,
      async (args, context) => {
        const commandArgs = ['cat', ...args.targets];

        return this.executeCommandWithParsing(
          commandArgs,
          (output) => {
            // Parse the output to identify individual files if multiple targets
            const result = {
              targets: args.targets,
              content: output,
              files: [] as Array<{
                path: string;
                content: string;
                type: 'file' | 'script' | 'symlink' | 'unknown';
              }>
            };

            if (args.targets.length === 1) {
              // Single target - simple case
              result.files.push({
                path: args.targets[0],
                content: output,
                type: 'file' // We could enhance this to detect type from path
              });
            } else {
              // Multiple targets - chezmoi cat concatenates them
              // For now, we'll store the combined output
              // TODO: Could enhance to separate individual files if needed
              result.files.push({
                path: 'combined',
                content: output,
                type: 'file'
              });
            }

            return result;
          },
          context
        );
      }
    );
  }

  private createDataTool(): ToolHandler {
    const schema = {
      format: {
        type: 'string',
        enum: ['json', 'yaml'],
        description: 'Output format (default: json)'
      }
    };

    return this.createToolHandler(
      'chezmoi_data',
      'Output the computed template data',
      schema,
      async (args, context) => {
        const baseArgs = ['data'];
        const flagMapping = {
          format: '--format'
        };

        const commandArgs = this.buildArgs(baseArgs, args, flagMapping);
        const outputFormat = args.format || 'json';

        return this.executeCommandWithParsing(
          commandArgs,
          (output) => {
            const parsedData = DataParser.parseData(output, outputFormat);
            const templateInfo = DataParser.extractTemplateInfo(parsedData);
            
            return {
              raw: output,
              format: outputFormat,
              parsed: parsedData,
              templateInfo
            };
          },
          context
        );
      }
    );
  }

  private createVerifyTool(): ToolHandler {
    const schema = {
      targets: {
        type: 'array',
        items: { type: 'string' },
        description: 'Array of specific targets to verify (defaults to all if not specified)'
      },
      ...this.getCommonSchema()
    };

    return this.createToolHandler(
      'chezmoi_verify',
      'Verify that targets match their target state',
      schema,
      async (args, context) => {
        const baseArgs = ['verify'];
        const flagMapping = {
          ...this.getCommonMapping()
        };

        const commandArgs = this.buildArgs(baseArgs, args, flagMapping);
        
        // Add target paths if specified
        if (args.targets && args.targets.length > 0) {
          commandArgs.push(...args.targets);
        }

        const response = await this.executeCommand(commandArgs, context);
        
        // For verify, we want to parse output regardless of exit code
        // Exit code 0 = all verified, exit code 1 = some mismatches
        const result = {
          verified: response.exit_code === 0,
          exit_code: response.exit_code,
          targets_checked: args.targets || ['all'],
          output: response.stdout || response.stderr || ''
        };

        if (response.exit_code === 0) {
          result.message = 'All targets match their target state';
          if (result.output.trim()) {
            result.details = result.output.trim();
          }
        } else {
          result.message = 'Some targets do not match their target state';
          result.mismatches = this.parseVerifyOutput(result.output);
        }

        // Add parsed output to response
        response.parsed_output = result;
        
        return response;
      }
    );
  }

  /**
   * Parse verify command output to identify mismatches
   */
  private parseVerifyOutput(output: string): Array<{
    path: string;
    status: string;
    description: string;
  }> {
    const lines = output.trim().split('\n').filter(line => line.trim());
    const mismatches: Array<{ path: string; status: string; description: string }> = [];

    for (const line of lines) {
      const trimmed = line.trim();
      if (!trimmed) continue;

      // Try to extract path and status information
      // Format varies, but typically includes file paths and status indicators
      const pathMatch = trimmed.match(/([^\s]+\.(yaml|yml|json|toml|conf|cfg|ini|sh|bash|zsh|fish)?)(.*)$/);
      if (pathMatch) {
        mismatches.push({
          path: pathMatch[1],
          status: 'mismatch',
          description: pathMatch[3]?.trim() || 'File does not match target state'
        });
      } else {
        // Fallback for unmatched lines
        mismatches.push({
          path: 'unknown',
          status: 'error',
          description: trimmed
        });
      }
    }

    return mismatches;
  }

  private createManagedTool(): ToolHandler {
    const schema = {
      paths: {
        type: 'array',
        items: { type: 'string' },
        description: 'Array of specific paths to check (defaults to all if not specified)'
      },
      format: {
        type: 'string',
        enum: ['json', 'yaml'],
        description: 'Output format'
      },
      path_style: {
        type: 'string',
        enum: ['absolute', 'relative'],
        description: 'Control path display style (default: relative)'
      },
      tree: {
        type: 'boolean',
        description: 'Display paths as a tree instead of a list'
      },
      ...this.getCommonSchema()
    };

    return this.createToolHandler(
      'chezmoi_managed',
      'List all managed entries in the destination directory',
      schema,
      async (args, context) => {
        const baseArgs = ['managed'];
        const flagMapping = {
          format: '--format',
          path_style: '--path-style',
          tree: '--tree',
          ...this.getCommonMapping()
        };

        const commandArgs = this.buildArgs(baseArgs, args, flagMapping);
        
        // Add specific paths if provided
        if (args.paths && args.paths.length > 0) {
          commandArgs.push(...args.paths);
        }

        return this.executeCommandWithParsing(
          commandArgs,
          (output) => {
            const result = {
              format: args.format || 'text',
              path_style: args.path_style || 'relative',
              tree: args.tree || false,
              paths_requested: args.paths || ['all'],
              managed_entries: [] as Array<{
                path: string;
                type: 'file' | 'directory' | 'symlink' | 'script' | 'unknown';
                status: string;
              }>
            };

            if (args.format === 'json') {
              try {
                const parsed = JSON.parse(output);
                result.managed_entries = Array.isArray(parsed) ? parsed.map(entry => ({
                  path: typeof entry === 'string' ? entry : entry.path || entry.name || 'unknown',
                  type: entry.type || 'unknown',
                  status: entry.status || 'managed'
                })) : [];
                return result;
              } catch (error) {
                // Fall back to text parsing
              }
            } else if (args.format === 'yaml') {
              // Parse YAML output using our DataParser
              try {
                const parsed = DataParser.parseData(output, 'yaml');
                if (Array.isArray(parsed)) {
                  result.managed_entries = parsed.map(entry => ({
                    path: typeof entry === 'string' ? entry : entry.path || entry.name || 'unknown',
                    type: entry.type || 'unknown',
                    status: entry.status || 'managed'
                  }));
                }
                return result;
              } catch (error) {
                // Fall back to text parsing
              }
            }

            // Parse text output
            const lines = output.trim().split('\n').filter(line => line.trim());
            for (const line of lines) {
              const trimmed = line.trim();
              if (!trimmed) continue;

              // Try to determine type from path/extension
              let type: 'file' | 'directory' | 'symlink' | 'script' | 'unknown' = 'file';
              if (trimmed.endsWith('/')) {
                type = 'directory';
              } else if (trimmed.includes(' -> ')) {
                type = 'symlink';
              } else if (trimmed.match(/\.(sh|bash|zsh|fish|py|rb|pl|js|ts)$/)) {
                type = 'script';
              }

              result.managed_entries.push({
                path: trimmed.replace(/\s*->\s*.*$/, ''), // Remove symlink target if present
                type,
                status: 'managed'
              });
            }

            result.total_managed = result.managed_entries.length;
            return result;
          },
          context
        );
      }
    );
  }

  private createUnmanagedTool(): ToolHandler {
    const schema = {
      paths: {
        type: 'array',
        items: { type: 'string' },
        description: 'Array of specific paths to check (defaults to all if not specified)'
      },
      nul_path_separator: {
        type: 'boolean',
        description: 'Separate paths with NUL character instead of newline'
      },
      path_style: {
        type: 'string',
        enum: ['absolute', 'relative'],
        description: 'Control path display style (default: relative)'
      },
      tree: {
        type: 'boolean',
        description: 'Display paths as a tree instead of a list'
      }
    };

    return this.createToolHandler(
      'chezmoi_unmanaged',
      'List files in the destination directory that are not managed by chezmoi',
      schema,
      async (args, context) => {
        const baseArgs = ['unmanaged'];
        const flagMapping = {
          nul_path_separator: '-0',
          path_style: '--path-style',
          tree: '--tree'
        };

        const commandArgs = this.buildArgs(baseArgs, args, flagMapping);
        
        // Add specific paths if provided
        if (args.paths && args.paths.length > 0) {
          commandArgs.push(...args.paths);
        }

        return this.executeCommandWithParsing(
          commandArgs,
          (output) => {
            const result = {
              path_style: args.path_style || 'relative',
              tree: args.tree || false,
              nul_separated: args.nul_path_separator || false,
              paths_requested: args.paths || ['all'],
              unmanaged_files: [] as Array<{
                path: string;
                type: 'file' | 'directory' | 'symlink' | 'unknown';
                reason: 'not_tracked' | 'ignored' | 'excluded';
              }>
            };

            // Split by appropriate separator
            const separator = args.nul_path_separator ? '\0' : '\n';
            const lines = output.split(separator).filter(line => line.trim());
            
            for (const line of lines) {
              const trimmed = line.trim();
              if (!trimmed) continue;

              // Determine file type from path
              let type: 'file' | 'directory' | 'symlink' | 'unknown' = 'file';
              if (trimmed.endsWith('/')) {
                type = 'directory';
              } else if (trimmed.includes(' -> ')) {
                type = 'symlink';
              }

              result.unmanaged_files.push({
                path: trimmed.replace(/\s*->\s*.*$/, ''), // Remove symlink target if present
                type,
                reason: 'not_tracked' // Default reason
              });
            }

            result.total_unmanaged = result.unmanaged_files.length;
            return result;
          },
          context
        );
      }
    );
  }

  private createIgnoredTool(): ToolHandler {
    const schema = {
      nul_path_separator: {
        type: 'boolean',
        description: 'Separate paths with NUL character instead of newline'
      },
      tree: {
        type: 'boolean',
        description: 'Display paths as a tree instead of a list'
      }
    };

    return this.createToolHandler(
      'chezmoi_ignored',
      'List entries that are ignored by chezmoi',
      schema,
      async (args, context) => {
        const baseArgs = ['ignored'];
        const flagMapping = {
          nul_path_separator: '-0',
          tree: '--tree'
        };

        const commandArgs = this.buildArgs(baseArgs, args, flagMapping);

        return this.executeCommandWithParsing(
          commandArgs,
          (output) => {
            const result = {
              tree: args.tree || false,
              nul_separated: args.nul_path_separator || false,
              ignored_entries: [] as Array<{
                path: string;
                type: 'file' | 'directory' | 'pattern' | 'unknown';
                ignore_source: 'chezmoiignore' | 'global' | 'template' | 'unknown';
              }>
            };

            // Split by appropriate separator
            const separator = args.nul_path_separator ? '\0' : '\n';
            const lines = output.split(separator).filter(line => line.trim());
            
            for (const line of lines) {
              const trimmed = line.trim();
              if (!trimmed) continue;

              // Try to determine type and ignore source
              let type: 'file' | 'directory' | 'pattern' | 'unknown' = 'unknown';
              let ignore_source: 'chezmoiignore' | 'global' | 'template' | 'unknown' = 'unknown';

              if (trimmed.endsWith('/')) {
                type = 'directory';
              } else if (trimmed.includes('*') || trimmed.includes('?') || trimmed.includes('[')) {
                type = 'pattern';
              } else {
                type = 'file';
              }

              // Heuristic to determine ignore source
              if (trimmed.includes('.chezmoiignore')) {
                ignore_source = 'chezmoiignore';
              } else if (trimmed.startsWith('!')) {
                ignore_source = 'template';
              } else {
                ignore_source = 'chezmoiignore'; // Most common case
              }

              result.ignored_entries.push({
                path: trimmed,
                type,
                ignore_source
              });
            }

            result.total_ignored = result.ignored_entries.length;
            return result;
          },
          context
        );
      }
    );
  }

  private createDumpTool(): ToolHandler {
    const schema = {
      targets: {
        type: 'array',
        items: { type: 'string' },
        description: 'Array of target paths to dump (defaults to all if not specified)'
      },
      format: {
        type: 'string',
        enum: ['json', 'yaml'],
        description: 'Output format (default: json)'
      },
      ...this.getCommonSchema()
    };

    return this.createToolHandler(
      'chezmoi_dump',
      'Display target state in JSON/YAML format',
      schema,
      async (args, context) => {
        const baseArgs = ['dump'];
        const flagMapping = {
          format: '--format',
          ...this.getCommonMapping()
        };

        const commandArgs = this.buildArgs(baseArgs, args, flagMapping);
        
        // Add target paths if specified
        if (args.targets && args.targets.length > 0) {
          commandArgs.push(...args.targets);
        }

        const outputFormat = args.format || 'json';

        return this.executeCommandWithParsing(
          commandArgs,
          (output) => {
            const result = {
              format: outputFormat,
              targets_requested: args.targets || ['all'],
              raw: output,
              parsed: null as any,
              summary: {
                total_entries: 0,
                entry_types: {} as Record<string, number>
              }
            };

            try {
              const parsedData = DataParser.parseData(output, outputFormat);
              result.parsed = parsedData;
              
              // Analyze the structure
              if (typeof parsedData === 'object' && parsedData !== null) {
                const entries = Object.keys(parsedData);
                result.summary.total_entries = entries.length;
                
                // Count entry types based on path extensions or patterns
                for (const entry of entries) {
                  const type = this.inferEntryType(entry);
                  result.summary.entry_types[type] = (result.summary.entry_types[type] || 0) + 1;
                }
              }
            } catch (error) {
              result.parsed = {
                _error: `Failed to parse ${outputFormat} output: ${error instanceof Error ? error.message : String(error)}`,
                _raw: output
              };
            }

            return result;
          },
          context
        );
      }
    );
  }

  private createDumpConfigTool(): ToolHandler {
    const schema = {
      format: {
        type: 'string',
        enum: ['json', 'yaml'],
        description: 'Output format (default: json)'
      }
    };

    return this.createToolHandler(
      'chezmoi_dump_config',
      'Dump configuration in JSON/YAML format',
      schema,
      async (args, context) => {
        const baseArgs = ['dump-config'];
        const flagMapping = {
          format: '--format'
        };

        const commandArgs = this.buildArgs(baseArgs, args, flagMapping);
        const outputFormat = args.format || 'json';

        return this.executeCommandWithParsing(
          commandArgs,
          (output) => {
            const result = {
              format: outputFormat,
              raw: output,
              config: null as any,
              summary: {
                sections: [] as string[],
                has_templates: false,
                has_encryption: false
              }
            };

            try {
              const configData = DataParser.parseData(output, outputFormat);
              result.config = configData;
              
              // Analyze configuration structure
              if (typeof configData === 'object' && configData !== null) {
                result.summary.sections = Object.keys(configData);
                result.summary.has_templates = !!configData.template;
                result.summary.has_encryption = !!(configData.encryption || configData.gpg || configData.age);
              }
            } catch (error) {
              result.config = {
                _error: `Failed to parse ${outputFormat} config: ${error instanceof Error ? error.message : String(error)}`,
                _raw: output
              };
            }

            return result;
          },
          context
        );
      }
    );
  }

  private createHelpTool(): ToolHandler {
    const schema = {
      command: {
        type: 'string',
        description: 'Show help for a specific command (optional)'
      }
    };

    return this.createToolHandler(
      'chezmoi_help',
      'Display help information',
      schema,
      async (args, context) => {
        const commandArgs = args.command ? ['help', args.command] : ['help'];

        return this.executeCommandWithParsing(
          commandArgs,
          (output) => {
            const result = {
              command: args.command || 'general',
              help_text: output,
              sections: [] as Array<{
                title: string;
                content: string;
              }>
            };

            // Parse help sections
            const lines = output.split('\n');
            let currentSection = '';
            let currentContent = '';

            for (const line of lines) {
              if (line.match(/^[A-Z][A-Z\s]+:$/)) {
                // New section header
                if (currentSection && currentContent) {
                  result.sections.push({
                    title: currentSection,
                    content: currentContent.trim()
                  });
                }
                currentSection = line.replace(':', '');
                currentContent = '';
              } else {
                currentContent += line + '\n';
              }
            }

            // Add final section
            if (currentSection && currentContent) {
              result.sections.push({
                title: currentSection,
                content: currentContent.trim()
              });
            }

            return result;
          },
          context
        );
      }
    );
  }

  private createLicenseTool(): ToolHandler {
    const schema = {};

    return this.createToolHandler(
      'chezmoi_license',
      'Display license information',
      schema,
      async (args, context) => {
        const commandArgs = ['license'];

        return this.executeCommandWithParsing(
          commandArgs,
          (output) => {
            return {
              license_text: output,
              summary: {
                has_license: output.trim().length > 0,
                contains_mit: output.toLowerCase().includes('mit'),
                contains_apache: output.toLowerCase().includes('apache'),
                contains_gpl: output.toLowerCase().includes('gpl'),
                contains_bsd: output.toLowerCase().includes('bsd')
              }
            };
          },
          context
        );
      }
    );
  }

  private createVersionTool(): ToolHandler {
    const schema = {};

    return this.createToolHandler(
      'chezmoi_version',
      'Display version information',
      schema,
      async (args, context) => {
        const commandArgs = ['--version'];

        return this.executeCommandWithParsing(
          commandArgs,
          (output) => {
            const result = {
              version_text: output,
              parsed: {
                version: null as string | null,
                commit: null as string | null,
                date: null as string | null,
                go_version: null as string | null
              }
            };

            // Parse version information
            const lines = output.split('\n');
            for (const line of lines) {
              const trimmed = line.trim();
              
              // Extract version number
              const versionMatch = trimmed.match(/chezmoi version ([^\s,]+)/);
              if (versionMatch) {
                result.parsed.version = versionMatch[1];
              }
              
              // Extract commit hash
              const commitMatch = trimmed.match(/commit ([a-f0-9]{7,})/);
              if (commitMatch) {
                result.parsed.commit = commitMatch[1];
              }
              
              // Extract build date
              const dateMatch = trimmed.match(/built at ([^,\n]+)/);
              if (dateMatch) {
                result.parsed.date = dateMatch[1].trim();
              }
              
              // Extract Go version
              const goMatch = trimmed.match(/built with go([^\s,]+)/);
              if (goMatch) {
                result.parsed.go_version = goMatch[1];
              }
            }

            return result;
          },
          context
        );
      }
    );
  }

  /**
   * Infer entry type from file path
   */
  private inferEntryType(path: string): string {
    if (path.endsWith('/')) return 'directory';
    if (path.includes('run_')) return 'script';
    if (path.includes('dot_')) return 'dotfile';
    if (path.includes('private_')) return 'private';
    if (path.includes('executable_')) return 'executable';
    if (path.includes('symlink_')) return 'symlink';
    if (path.includes('encrypted_')) return 'encrypted';
    if (path.includes('template_')) return 'template';
    return 'file';
  }

}