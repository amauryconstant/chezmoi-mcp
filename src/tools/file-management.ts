import { BaseTool } from './base.js';
import type { ToolHandler, ExecutionContext } from '../types/index.js';

export class FileManagementTools extends BaseTool {
  getTools(): ToolHandler[] {
    return [
      this.createAddTool(),
      this.createApplyTool(),
      this.createEditTool(),
      this.createDiffTool(),
      this.createForgetTool(),
      this.createDestroyTool()
    ];
  }

  private createAddTool(): ToolHandler {
    const schema = {
      targets: {
        type: 'array',
        items: { type: 'string' },
        required: true,
        description: 'Array of target file/directory paths'
      },
      autotemplate: {
        type: 'boolean',
        description: 'Automatically generate templates by replacing config variable values'
      },
      create: {
        type: 'boolean',
        description: 'Add files that should exist, regardless of contents'
      },
      encrypt: {
        type: 'boolean',
        description: 'Encrypt files using defined encryption method'
      },
      exact: {
        type: 'boolean',
        description: 'Set exact attribute on added directories'
      },
      follow: {
        type: 'boolean',
        description: 'Add symlink target instead of symlink'
      },
      force: {
        type: 'boolean',
        description: 'Add targets even if overwriting source template'
      },
      prompt: {
        type: 'boolean',
        description: 'Interactively prompt before adding each file'
      },
      quiet: {
        type: 'boolean',
        description: 'Suppress warnings about ignored entries'
      },
      secrets: {
        type: 'string',
        enum: ['ignore', 'warning', 'error'],
        description: 'Control action when a secret is found'
      },
      template: {
        type: 'boolean',
        description: 'Set template attribute on added files/symlinks'
      },
      template_symlinks: {
        type: 'boolean',
        description: 'Create symlink templates for absolute paths'
      },
      ...this.getCommonSchema()
    };

    return this.createToolHandler(
      'chezmoi_add',
      'Add files to chezmoi management',
      schema,
      async (args, context) => {
        const validation = this.validateParameters(args, schema);
        if (!validation.valid) {
          return this.createErrorResponse('chezmoi add', validation.error!, context?.working_directory);
        }

        const baseArgs = ['add'];
        const flagMapping = {
          autotemplate: '--autotemplate',
          create: '--create',
          encrypt: '--encrypt',
          exact: '--exact',
          follow: '--follow',
          force: '--force',
          prompt: '--prompt',
          quiet: '--quiet',
          secrets: '--secrets',
          template: '--template',
          template_symlinks: '--template-symlinks',
          ...this.getCommonMapping()
        };

        const commandArgs = this.buildArgs(baseArgs, args, flagMapping);
        commandArgs.push(...args.targets);

        return this.executeCommand(commandArgs, context);
      }
    );
  }

  private createApplyTool(): ToolHandler {
    const schema = {
      targets: {
        type: 'array',
        items: { type: 'string' },
        description: 'Array of target file/directory paths (if empty, applies to all)'
      },
      source_path: {
        type: 'boolean',
        description: 'Specifies targets by source path instead of target path'
      },
      ...this.getCommonSchema()
    };

    return this.createToolHandler(
      'chezmoi_apply',
      'Apply changes to target files',
      schema,
      async (args, context) => {
        const validation = this.validateParameters(args, schema);
        if (!validation.valid) {
          return this.createErrorResponse('chezmoi apply', validation.error!, context?.working_directory);
        }

        const baseArgs = ['apply'];
        const flagMapping = {
          source_path: '--source-path',
          ...this.getCommonMapping()
        };

        const commandArgs = this.buildArgs(baseArgs, args, flagMapping);
        if (args.targets && args.targets.length > 0) {
          commandArgs.push(...args.targets);
        }

        return this.executeCommand(commandArgs, context);
      }
    );
  }

  private createEditTool(): ToolHandler {
    const schema = {
      targets: {
        type: 'array',
        items: { type: 'string' },
        description: 'Array of target file/symlink paths'
      },
      apply: {
        type: 'boolean',
        description: 'Apply target immediately after editing'
      },
      hardlink: {
        type: 'boolean',
        description: 'Invoke editor with hard link to source file'
      },
      watch: {
        type: 'boolean',
        description: 'Automatically apply changes when files are saved'
      },
      ...this.getCommonSchema()
    };

    return this.createToolHandler(
      'chezmoi_edit',
      'Edit managed files',
      schema,
      async (args, context) => {
        const validation = this.validateParameters(args, schema);
        if (!validation.valid) {
          return this.createErrorResponse('chezmoi edit', validation.error!, context?.working_directory);
        }

        const baseArgs = ['edit'];
        const flagMapping = {
          apply: '--apply',
          hardlink: '--hardlink',
          watch: '--watch',
          ...this.getCommonMapping()
        };

        const commandArgs = this.buildArgs(baseArgs, args, flagMapping);
        if (args.targets && args.targets.length > 0) {
          commandArgs.push(...args.targets);
        }

        return this.executeCommand(commandArgs, context);
      }
    );
  }

  private createDiffTool(): ToolHandler {
    const schema = {
      targets: {
        type: 'array',
        items: { type: 'string' },
        description: 'Array of target file/directory paths (if empty, shows all)'
      },
      pager: {
        type: 'string',
        description: 'Specify a pager for output'
      },
      reverse: {
        type: 'boolean',
        description: 'Reverse the diff direction'
      },
      script_contents: {
        type: 'boolean',
        description: 'Show script contents'
      },
      ...this.getCommonSchema()
    };

    return this.createToolHandler(
      'chezmoi_diff',
      'Show file differences',
      schema,
      async (args, context) => {
        const validation = this.validateParameters(args, schema);
        if (!validation.valid) {
          return this.createErrorResponse('chezmoi diff', validation.error!, context?.working_directory);
        }

        const baseArgs = ['diff'];
        const flagMapping = {
          pager: '--pager',
          reverse: '--reverse',
          script_contents: '--script-contents',
          ...this.getCommonMapping()
        };

        const commandArgs = this.buildArgs(baseArgs, args, flagMapping);
        if (args.targets && args.targets.length > 0) {
          commandArgs.push(...args.targets);
        }

        return this.executeCommand(commandArgs, context);
      }
    );
  }

  private createForgetTool(): ToolHandler {
    const schema = {
      targets: {
        type: 'array',
        items: { type: 'string' },
        required: true,
        description: 'Array of target file/directory paths to stop managing'
      }
    };

    return this.createToolHandler(
      'chezmoi_forget',
      'Stop managing files without deletion',
      schema,
      async (args, context) => {
        const validation = this.validateParameters(args, schema);
        if (!validation.valid) {
          return this.createErrorResponse('chezmoi forget', validation.error!, context?.working_directory);
        }

        const commandArgs = ['forget', ...args.targets];
        return this.executeCommand(commandArgs, context);
      }
    );
  }

  private createDestroyTool(): ToolHandler {
    const schema = {
      targets: {
        type: 'array',
        items: { type: 'string' },
        required: true,
        description: 'Array of target file/directory paths to destroy'
      },
      force: {
        type: 'boolean',
        description: 'Destroy files without prompting for confirmation'
      },
      recursive: {
        type: 'boolean',
        description: 'Recursively destroy files in subdirectories'
      }
    };

    return this.createToolHandler(
      'chezmoi_destroy',
      'Permanently remove files from both source and destination',
      schema,
      async (args, context) => {
        const validation = this.validateParameters(args, schema);
        if (!validation.valid) {
          return this.createErrorResponse('chezmoi destroy', validation.error!, context?.working_directory);
        }

        const baseArgs = ['destroy'];
        const flagMapping = {
          force: '--force',
          recursive: '--recursive'
        };

        const commandArgs = this.buildArgs(baseArgs, args, flagMapping);
        commandArgs.push(...args.targets);

        return this.executeCommand(commandArgs, context);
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