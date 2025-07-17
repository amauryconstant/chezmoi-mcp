import { BaseTool } from './base.js';
import type { ToolHandler, ExecutionContext } from '../types/index.js';

export class RepositoryTools extends BaseTool {
  getTools(): ToolHandler[] {
    return [
      this.createInitTool(),
      this.createUpdateTool(),
      this.createGitTool(),
      this.createImportTool(),
      this.createStateTool()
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
        const validation = this.validateParameters(args, schema);
        if (!validation.valid) {
          return this.createErrorResponse('chezmoi init', validation.error!, context?.working_directory);
        }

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
        const validation = this.validateParameters(args, schema);
        if (!validation.valid) {
          return this.createErrorResponse('chezmoi update', validation.error!, context?.working_directory);
        }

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
        const validation = this.validateParameters(args, schema);
        if (!validation.valid) {
          return this.createErrorResponse('chezmoi git', validation.error!, context?.working_directory);
        }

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
        const validation = this.validateParameters(args, schema);
        if (!validation.valid) {
          return this.createErrorResponse('chezmoi import', validation.error!, context?.working_directory);
        }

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
        const validation = this.validateParameters(args, schema);
        if (!validation.valid) {
          return this.createErrorResponse('chezmoi state', validation.error!, context?.working_directory);
        }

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

  private createErrorResponse(command: string, error: string, workingDirectory?: string) {
    return {
      command,
      exit_code: -1,
      working_directory: workingDirectory || process.cwd(),
      stdout: '',
      stderr: `Validation error: ${error}`,
      execution_time_ms: 0
    };
  }
}