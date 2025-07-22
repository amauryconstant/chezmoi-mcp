import { BaseTool } from './base.js';
import type { ToolHandler, ExecutionContext } from '../types/index.js';

export class RepositoryTools extends BaseTool {
  getTools(): ToolHandler[] {
    return [
      this.createInitTool(),
      this.createUpdateTool(),
      this.createGitTool(),
      this.createImportTool(),
      this.createStateTool(),
      this.createPurgeTool()
    ];
  }

  private createInitTool(): ToolHandler {
    const schema = {
      repo: {
        type: 'string',
        description: 'Repository URL or shorthand (user, user/repo, etc.)'
      },
      apply: {
        type: 'boolean',
        description: 'Run chezmoi apply after setup'
      },
      branch: {
        type: 'string',
        description: 'Specify a specific branch to checkout'
      },
      purge: {
        type: 'boolean',
        description: 'Remove source and config directories after applying'
      },
      one_shot: {
        type: 'boolean',
        description: 'Install dotfiles and remove all chezmoi traces'
      },
      ssh: {
        type: 'boolean',
        description: 'Use SSH instead of HTTPS for repository URL'
      },
      guess_repo_url: {
        type: 'boolean',
        description: 'Enable repository URL guessing'
      }
    };

    return this.createToolHandler(
      'chezmoi_init',
      'Initialize chezmoi repository',
      schema,
      async (args, context) => {

        const baseArgs = ['init'];
        const flagMapping = {
          apply: '--apply',
          branch: '--branch',
          purge: '--purge',
          one_shot: '--one-shot',
          ssh: '--ssh',
          guess_repo_url: '--guess-repo-url'
        };

        const commandArgs = this.buildArgs(baseArgs, args, flagMapping);
        if (args.repo) {
          commandArgs.push(args.repo);
        }

        return this.executeCommand(commandArgs, context);
      }
    );
  }

  private createUpdateTool(): ToolHandler {
    const schema = {
      apply: {
        type: 'boolean',
        description: 'Apply changes after pulling'
      },
      recurse_submodules: {
        type: 'boolean',
        description: 'Update submodules recursively'
      },
      ...this.getCommonSchema()
    };

    return this.createToolHandler(
      'chezmoi_update',
      'Update managed files from source',
      schema,
      async (args, context) => {

        const baseArgs = ['update'];
        const flagMapping = {
          apply: '--apply',
          recurse_submodules: '--recurse-submodules',
          ...this.getCommonMapping()
        };

        const commandArgs = this.buildArgs(baseArgs, args, flagMapping);

        return this.executeCommand(commandArgs, context);
      }
    );
  }

  private createGitTool(): ToolHandler {
    const schema = {
      args: {
        type: 'array',
        items: { type: 'string' },
        required: true,
        description: 'Array of git command arguments'
      },
      use_builtin_git: {
        type: 'boolean',
        description: 'Use chezmoi\'s builtin git implementation'
      }
    };

    return this.createToolHandler(
      'chezmoi_git',
      'Execute git commands in the working tree',
      schema,
      async (args, context) => {

        const baseArgs = ['git'];
        const flagMapping = {
          use_builtin_git: '--use-builtin-git'
        };

        const commandArgs = this.buildArgs(baseArgs, args, flagMapping);
        commandArgs.push(...args.args);

        return this.executeCommand(commandArgs, context);
      }
    );
  }

  private createImportTool(): ToolHandler {
    const schema = {
      source: {
        type: 'string',
        required: true,
        description: 'Source file or directory path'
      },
      destination: {
        type: 'string',
        description: 'Destination path in chezmoi'
      },
      strip_components: {
        type: 'number',
        integer: true,
        min: 0,
        description: 'Number of path components to strip'
      },
      exact: {
        type: 'boolean',
        description: 'Set exact attribute on imported directories'
      },
      remove_destination: {
        type: 'boolean',
        description: 'Remove destination before importing'
      }
    };

    return this.createToolHandler(
      'chezmoi_import',
      'Import external files into chezmoi management',
      schema,
      async (args, context) => {

        const baseArgs = ['import'];
        const flagMapping = {
          destination: '--destination',
          strip_components: '--strip-components',
          exact: '--exact',
          remove_destination: '--remove-destination'
        };

        const commandArgs = this.buildArgs(baseArgs, args, flagMapping);
        commandArgs.push(args.source);

        return this.executeCommand(commandArgs, context);
      }
    );
  }

  private createStateTool(): ToolHandler {
    const schema = {
      action: {
        type: 'string',
        enum: ['dump', 'reset', 'migrate'],
        required: true,
        description: 'State action to perform'
      },
      bucket: {
        type: 'string',
        description: 'Specific state bucket to operate on'
      },
      key: {
        type: 'string',
        description: 'Specific state key to operate on'
      }
    };

    return this.createToolHandler(
      'chezmoi_state',
      'Manage chezmoi internal state',
      schema,
      async (args, context) => {

        const baseArgs = ['state', args.action];
        const flagMapping = {
          bucket: '--bucket',
          key: '--key'
        };

        const commandArgs = this.buildArgs(baseArgs, args, flagMapping);

        return this.executeCommandWithParsing(
          commandArgs,
          (output) => {
            if (args.action === 'dump') {
              try {
                return JSON.parse(output);
              } catch {
                return { raw: output };
              }
            }
            return { message: output.trim() };
          },
          context
        );
      }
    );
  }

  private createPurgeTool(): ToolHandler {
    const schema = {
      force: {
        type: 'boolean',
        description: 'Remove without prompting'
      },
      binary: {
        type: 'boolean',
        description: 'Purge chezmoi binary as well'
      }
    };

    return this.createToolHandler(
      'chezmoi_purge',
      'Remove chezmoi\'s configuration, state, and source directory, but leave the target state intact',
      schema,
      async (args, context) => {
        const baseArgs = ['purge'];
        const flagMapping = {
          force: '--force',
          binary: '--binary'
        };

        const commandArgs = this.buildArgs(baseArgs, args, flagMapping);

        return this.executeCommandWithParsing(
          commandArgs,
          (output) => {
            const result = {
              force: args.force || false,
              purge_binary: args.binary || false,
              removed_items: [] as Array<{
                type: 'config' | 'state' | 'source_dir' | 'binary' | 'cache';
                path: string;
                status: 'removed' | 'not_found' | 'error';
              }>
            };

            // Parse output to identify what was removed
            const lines = output.trim().split('\n').filter(line => line.trim());
            
            for (const line of lines) {
              const trimmed = line.trim();
              if (!trimmed) continue;

              // Try to extract information about removed items
              if (trimmed.includes('remov') || trimmed.includes('delet')) {
                let type: 'config' | 'state' | 'source_dir' | 'binary' | 'cache' = 'config';
                let status: 'removed' | 'not_found' | 'error' = 'removed';

                if (trimmed.includes('source') || trimmed.includes('repository')) {
                  type = 'source_dir';
                } else if (trimmed.includes('state')) {
                  type = 'state';
                } else if (trimmed.includes('config')) {
                  type = 'config';
                } else if (trimmed.includes('binary') || trimmed.includes('executable')) {
                  type = 'binary';
                } else if (trimmed.includes('cache')) {
                  type = 'cache';
                }

                if (trimmed.includes('not found') || trimmed.includes('does not exist')) {
                  status = 'not_found';
                } else if (trimmed.includes('error') || trimmed.includes('failed')) {
                  status = 'error';
                }

                // Try to extract path
                const pathMatch = trimmed.match(/([/~][^\s]+)/);
                const path = pathMatch ? pathMatch[1] : 'unknown';

                result.removed_items.push({
                  type,
                  path,
                  status
                });
              }
            }

            // Summary
            result.summary = {
              total_items: result.removed_items.length,
              successfully_removed: result.removed_items.filter(i => i.status === 'removed').length,
              not_found: result.removed_items.filter(i => i.status === 'not_found').length,
              errors: result.removed_items.filter(i => i.status === 'error').length,
              purge_complete: result.removed_items.filter(i => i.status === 'error').length === 0
            };

            if (result.summary.purge_complete) {
              result.message = 'Chezmoi has been successfully purged from this system';
            } else {
              result.message = 'Purge completed with some errors or items not found';
            }

            return result;
          },
          context
        );
      }
    );
  }

}