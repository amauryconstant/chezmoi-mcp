import { BaseTool } from './base.js';
import type { ToolHandler, ExecutionContext } from '../types/index.js';

export class UtilityTools extends BaseTool {
  getTools(): ToolHandler[] {
    return [
      this.createCompletionTool(),
      this.createEncryptTool(),
      this.createDecryptTool(),
      this.createGenerateTool(),
      this.createMergeTool(),
      this.createSecretTool(),
      this.createCdTool(),
      this.createExecuteTemplateTool(),
      this.createMergeAllTool(),
      this.createArchiveTool(),
      this.createUpgradeTool(),
      this.createEditConfigTool(),
      this.createCompletionPowershellTool(),
      this.createCompletionFishTool(),
      this.createCompletionZshTool()
    ];
  }

  private createCompletionTool(): ToolHandler {
    const schema = {
      shell: {
        type: 'string',
        enum: ['bash', 'fish', 'powershell', 'zsh'],
        required: true,
        description: 'Shell type for completion generation'
      },
      output: {
        type: 'string',
        description: 'Output file path (defaults to stdout)'
      }
    };

    return this.createToolHandler(
      'chezmoi_completion',
      'Generate shell completion code',
      schema,
      async (args, context) => {

        const baseArgs = ['completion', args.shell];
        const flagMapping = {
          output: '--output'
        };

        const commandArgs = this.buildArgs(baseArgs, args, flagMapping);

        return this.executeCommand(commandArgs, context);
      }
    );
  }

  private createEncryptTool(): ToolHandler {
    const schema = {
      files: {
        type: 'array',
        items: { type: 'string' },
        description: 'Array of file paths to encrypt'
      },
      output: {
        type: 'string',
        description: 'Output file path (defaults to stdout)'
      },
      stdin: {
        type: 'boolean',
        description: 'Read from standard input if no files specified'
      }
    };

    return this.createToolHandler(
      'chezmoi_encrypt',
      'Encrypt files using chezmoi\'s configured encryption',
      schema,
      async (args, context) => {

        const baseArgs = ['encrypt'];
        const flagMapping = {
          output: '--output'
        };

        const commandArgs = this.buildArgs(baseArgs, args, flagMapping);
        if (args.files && args.files.length > 0) {
          commandArgs.push(...args.files);
        }

        return this.executeCommand(commandArgs, context);
      }
    );
  }

  private createDecryptTool(): ToolHandler {
    const schema = {
      files: {
        type: 'array',
        items: { type: 'string' },
        description: 'Array of encrypted file paths to decrypt'
      },
      output: {
        type: 'string',
        description: 'Output file path (defaults to stdout)'
      },
      stdin: {
        type: 'boolean',
        description: 'Read from standard input if no files specified'
      }
    };

    return this.createToolHandler(
      'chezmoi_decrypt',
      'Decrypt files using chezmoi\'s configured encryption',
      schema,
      async (args, context) => {

        const baseArgs = ['decrypt'];
        const flagMapping = {
          output: '--output'
        };

        const commandArgs = this.buildArgs(baseArgs, args, flagMapping);
        if (args.files && args.files.length > 0) {
          commandArgs.push(...args.files);
        }

        return this.executeCommand(commandArgs, context);
      }
    );
  }

  private createGenerateTool(): ToolHandler {
    const schema = {
      template: {
        type: 'string',
        required: true,
        description: 'Template name or path'
      },
      output: {
        type: 'string',
        description: 'Output file path'
      },
      variables: {
        type: 'object',
        description: 'Template variables to use'
      }
    };

    return this.createToolHandler(
      'chezmoi_generate',
      'Generate files from templates',
      schema,
      async (args, context) => {

        const baseArgs = ['generate'];
        const flagMapping = {
          output: '--output'
        };

        const commandArgs = this.buildArgs(baseArgs, args, flagMapping);
        
        // Add template variables as environment variables
        const env = { ...context?.env };
        if (args.variables) {
          for (const [key, value] of Object.entries(args.variables)) {
            env[`CHEZMOI_${key.toUpperCase()}`] = String(value);
          }
        }

        commandArgs.push(args.template);

        return this.executeCommand(commandArgs, { ...context, env });
      }
    );
  }

  private createMergeTool(): ToolHandler {
    const schema = {
      targets: {
        type: 'array',
        items: { type: 'string' },
        description: 'Array of target paths with conflicts'
      },
      strategy: {
        type: 'string',
        enum: ['auto', 'manual', 'theirs', 'ours'],
        description: 'Merge strategy'
      }
    };

    return this.createToolHandler(
      'chezmoi_merge',
      'Resolve merge conflicts',
      schema,
      async (args, context) => {

        const baseArgs = ['merge'];
        const flagMapping = {
          strategy: '--strategy'
        };

        const commandArgs = this.buildArgs(baseArgs, args, flagMapping);
        if (args.targets && args.targets.length > 0) {
          commandArgs.push(...args.targets);
        }

        return this.executeCommand(commandArgs, context);
      }
    );
  }

  private createSecretTool(): ToolHandler {
    const schema = {
      provider: {
        type: 'string',
        required: true,
        description: 'Secret provider (e.g., keyring, pass, vault)'
      },
      action: {
        type: 'string',
        enum: ['get', 'set', 'delete'],
        required: true,
        description: 'Action to perform'
      },
      key: {
        type: 'string',
        required: true,
        description: 'Secret key identifier'
      },
      value: {
        type: 'string',
        description: 'Secret value (for set operations)'
      }
    };

    return this.createToolHandler(
      'chezmoi_secret',
      'Manage secrets with various providers',
      schema,
      async (args, context) => {

        // Validate that value is provided for set operations
        if (args.action === 'set' && !args.value) {
          return this.createErrorResponse('chezmoi secret', 'Value is required for set operations', context?.working_directory);
        }

        const baseArgs = ['secret', args.action];
        const flagMapping = {
          provider: '--provider',
          value: '--value'
        };

        const commandArgs = this.buildArgs(baseArgs, args, flagMapping);
        commandArgs.push(args.key);

        return this.executeCommand(commandArgs, context);
      }
    );
  }

  private createCdTool(): ToolHandler {
    const schema = {};

    return this.createToolHandler(
      'chezmoi_cd',
      'Get chezmoi source directory path',
      schema,
      async (args, context) => {
        const commandArgs = ['source-path'];

        return this.executeCommandWithParsing(
          commandArgs,
          (output) => {
            return {
              source_directory: output.trim()
            };
          },
          context
        );
      }
    );
  }

  private createExecuteTemplateTool(): ToolHandler {
    const schema = {
      template: {
        type: 'string',
        description: 'Template content to execute (or filename if using --file flag)'
      },
      file: {
        type: 'boolean',
        description: 'Treat template parameter as filename instead of literal template'
      },
      init: {
        type: 'boolean',
        description: 'Include simulated initialization-only functions'
      },
      prompt_string: {
        type: 'array',
        items: { type: 'string' },
        description: 'Simulate prompt responses with predefined values (format: key=value)'
      },
      with_stdin: {
        type: 'boolean',
        description: 'Set .chezmoi.stdin to standard input contents'
      }
    };

    return this.createToolHandler(
      'chezmoi_execute_template',
      'Execute templates for testing or scripting purposes',
      schema,
      async (args, context) => {
        const baseArgs = ['execute-template'];
        const flagMapping = {
          file: '--file',
          init: '--init',
          prompt_string: (values: string[]) => {
            const result: string[] = [];
            for (const value of values) {
              result.push('--promptString', value);
            }
            return result;
          },
          with_stdin: '--with-stdin'
        };

        const commandArgs = this.buildArgs(baseArgs, args, flagMapping);
        
        // Add template content/filename as positional argument if provided
        if (args.template) {
          commandArgs.push(args.template);
        }

        return this.executeCommandWithParsing(
          commandArgs,
          (output) => {
            return {
              template_input: args.template || 'stdin',
              output: output,
              executed_with_flags: {
                file: args.file || false,
                init: args.init || false,
                with_stdin: args.with_stdin || false,
                prompt_strings: args.prompt_string || []
              }
            };
          },
          context
        );
      }
    );
  }

  private createMergeAllTool(): ToolHandler {
    const schema = {
      init: {
        type: 'boolean',
        description: 'Regenerate and reload the config file from its template'
      },
      recursive: {
        type: 'boolean',
        description: 'Recurse into subdirectories (enabled by default)'
      }
    };

    return this.createToolHandler(
      'chezmoi_merge_all',
      'Perform three-way merges for files where the actual state does not match the target state',
      schema,
      async (args, context) => {
        const baseArgs = ['merge-all'];
        const flagMapping = {
          init: '--init',
          recursive: '--recursive'
        };

        const commandArgs = this.buildArgs(baseArgs, args, flagMapping);

        return this.executeCommandWithParsing(
          commandArgs,
          (output) => {
            const result = {
              init_config: args.init || false,
              recursive: args.recursive !== false, // Default to true
              merge_results: [] as Array<{
                file: string;
                status: 'merged' | 'conflict' | 'no_change' | 'error';
                conflicts?: number;
                resolution?: 'auto' | 'manual' | 'skipped';
              }>
            };

            // Parse output to identify merge results
            const lines = output.trim().split('\n').filter(line => line.trim());
            
            for (const line of lines) {
              const trimmed = line.trim();
              if (!trimmed) continue;

              // Try to extract merge information
              // Format may vary but typically shows merge status
              if (trimmed.includes('merge') || trimmed.includes('conflict')) {
                const pathMatch = trimmed.match(/([^\s]+\.[^\s]+)/);
                if (pathMatch) {
                  let status: 'merged' | 'conflict' | 'no_change' | 'error' = 'merged';
                  let resolution: 'auto' | 'manual' | 'skipped' | undefined;
                  let conflicts: number | undefined;

                  if (trimmed.toLowerCase().includes('conflict')) {
                    status = 'conflict';
                    resolution = 'manual';
                    // Try to extract conflict count
                    const conflictMatch = trimmed.match(/(\d+)\s*conflict/);
                    if (conflictMatch) {
                      conflicts = parseInt(conflictMatch[1], 10);
                    }
                  } else if (trimmed.toLowerCase().includes('merged')) {
                    status = 'merged';
                    resolution = 'auto';
                  } else if (trimmed.toLowerCase().includes('skip')) {
                    status = 'no_change';
                    resolution = 'skipped';
                  } else if (trimmed.toLowerCase().includes('error')) {
                    status = 'error';
                  }

                  result.merge_results.push({
                    file: pathMatch[1],
                    status,
                    ...(conflicts !== undefined && { conflicts }),
                    ...(resolution && { resolution })
                  });
                }
              }
            }

            // Summary statistics
            result.summary = {
              total_files: result.merge_results.length,
              merged: result.merge_results.filter(r => r.status === 'merged').length,
              conflicts: result.merge_results.filter(r => r.status === 'conflict').length,
              no_change: result.merge_results.filter(r => r.status === 'no_change').length,
              errors: result.merge_results.filter(r => r.status === 'error').length,
              total_conflicts: result.merge_results.reduce((sum, r) => sum + (r.conflicts || 0), 0)
            };

            return result;
          },
          context
        );
      }
    );
  }

  private createArchiveTool(): ToolHandler {
    const schema = {
      targets: {
        type: 'array',
        items: { type: 'string' },
        description: 'Array of target paths to archive (defaults to all if not specified)'
      },
      format: {
        type: 'string',
        enum: ['tar', 'tar.gz', 'tgz', 'zip'],
        description: 'Archive format (default: tar)'
      },
      gzip: {
        type: 'boolean',
        description: 'Compress archive with gzip (automatically set for tar.gz/tgz)'
      },
      output: {
        type: 'string',
        description: 'Output file path (format detected from extension)'
      },
      ...this.getCommonSchema()
    };

    return this.createToolHandler(
      'chezmoi_archive',
      'Create an archive of the target state',
      schema,
      async (args, context) => {
        const baseArgs = ['archive'];
        const flagMapping = {
          format: '--format',
          gzip: '--gzip',
          output: '--output',
          ...this.getCommonMapping()
        };

        const commandArgs = this.buildArgs(baseArgs, args, flagMapping);
        
        // Add target paths if specified
        if (args.targets && args.targets.length > 0) {
          commandArgs.push(...args.targets);
        }

        const archiveFormat = args.format || 'tar';
        
        return this.executeCommandWithParsing(
          commandArgs,
          (output) => {
            const result = {
              format: archiveFormat,
              targets_requested: args.targets || ['all'],
              gzip_compression: args.gzip || ['tar.gz', 'tgz'].includes(archiveFormat),
              output_file: args.output || null,
              summary: {
                archive_created: true,
                size_bytes: output.length,
                compressed: args.gzip || ['tar.gz', 'tgz', 'zip'].includes(archiveFormat),
                binary_data: true
              }
            };

            // If output is binary (archive data), don't include raw output
            if (args.output) {
              result.output_file = args.output;
              result.message = `Archive created: ${args.output}`;
            } else {
              result.message = 'Archive data generated (pipe to file or tar command)';
              result.note = 'Binary archive data not displayed';
            }

            return result;
          },
          context
        );
      }
    );
  }

  private createUpgradeTool(): ToolHandler {
    const schema = {
      method: {
        type: 'string',
        description: 'Upgrade method (depends on how chezmoi was installed)'
      },
      executable: {
        type: 'string',
        description: 'Path to executable to upgrade'
      }
    };

    return this.createToolHandler(
      'chezmoi_upgrade',
      'Upgrade chezmoi to the latest version',
      schema,
      async (args, context) => {
        const baseArgs = ['upgrade'];
        const flagMapping = {
          method: '--method',
          executable: '--executable'
        };

        const commandArgs = this.buildArgs(baseArgs, args, flagMapping);

        return this.executeCommandWithParsing(
          commandArgs,
          (output) => {
            const result = {
              method: args.method || 'auto-detect',
              executable: args.executable || 'current',
              upgrade_output: output,
              summary: {
                success: false,
                already_latest: false,
                version_changed: false,
                errors: [] as string[]
              }
            };

            // Parse upgrade output
            const lines = output.split('\n');
            for (const line of lines) {
              const trimmed = line.trim().toLowerCase();
              
              if (trimmed.includes('already') && trimmed.includes('latest')) {
                result.summary.already_latest = true;
                result.summary.success = true;
              } else if (trimmed.includes('upgraded') || trimmed.includes('updated')) {
                result.summary.version_changed = true;
                result.summary.success = true;
              } else if (trimmed.includes('error') || trimmed.includes('failed')) {
                result.summary.errors.push(line.trim());
              }
            }

            if (result.summary.errors.length === 0 && (result.summary.already_latest || result.summary.version_changed)) {
              result.summary.success = true;
            }

            return result;
          },
          context
        );
      }
    );
  }

  private createEditConfigTool(): ToolHandler {
    const schema = {};

    return this.createToolHandler(
      'chezmoi_edit_config',
      'Edit the configuration file',
      schema,
      async (args, context) => {
        const commandArgs = ['edit-config'];

        return this.executeCommandWithParsing(
          commandArgs,
          (output) => {
            return {
              action: 'edit_config',
              message: 'Configuration editor launched',
              output: output,
              note: 'This command typically opens an interactive editor'
            };
          },
          context
        );
      }
    );
  }

  private createCompletionPowershellTool(): ToolHandler {
    const schema = {};

    return this.createToolHandler(
      'chezmoi_completion_powershell',
      'Generate PowerShell shell completion script',
      schema,
      async (args, context) => {
        const commandArgs = ['completion', 'powershell'];

        return this.executeCommandWithParsing(
          commandArgs,
          (output) => {
            return {
              shell: 'powershell',
              completion_script: output,
              installation_note: 'Save this script and source it in your PowerShell profile',
              summary: {
                script_generated: true,
                shell_type: 'powershell',
                length: output.length
              }
            };
          },
          context
        );
      }
    );
  }

  private createCompletionFishTool(): ToolHandler {
    const schema = {};

    return this.createToolHandler(
      'chezmoi_completion_fish',
      'Generate Fish shell completion script',
      schema,
      async (args, context) => {
        const commandArgs = ['completion', 'fish'];

        return this.executeCommandWithParsing(
          commandArgs,
          (output) => {
            return {
              shell: 'fish',
              completion_script: output,
              installation_note: 'Save this script to ~/.config/fish/completions/chezmoi.fish',
              summary: {
                script_generated: true,
                shell_type: 'fish',
                length: output.length
              }
            };
          },
          context
        );
      }
    );
  }

  private createCompletionZshTool(): ToolHandler {
    const schema = {};

    return this.createToolHandler(
      'chezmoi_completion_zsh',
      'Generate Zsh shell completion script',
      schema,
      async (args, context) => {
        const commandArgs = ['completion', 'zsh'];

        return this.executeCommandWithParsing(
          commandArgs,
          (output) => {
            return {
              shell: 'zsh',
              completion_script: output,
              installation_note: 'Save this script to a directory in your $fpath and restart your shell',
              summary: {
                script_generated: true,
                shell_type: 'zsh',
                length: output.length
              }
            };
          },
          context
        );
      }
    );
  }

}