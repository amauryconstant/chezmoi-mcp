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
      this.createDestroyTool(),
      this.createChattrTool(),
      this.createReAddTool(),
      this.createManageTool(),
      this.createUnmanageTool(),
      this.createRemoveTool(),
      this.createEditConfigTemplateTool()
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

  private createChattrTool(): ToolHandler {
    const schema = {
      modifier: {
        type: 'string',
        required: true,
        description: 'Attribute modifier (e.g., "template", "+private", "-executable", "create,private")'
      },
      targets: {
        type: 'array',
        items: { type: 'string' },
        required: true,
        description: 'Array of target file/directory paths'
      },
      recursive: {
        type: 'boolean',
        description: 'Apply changes recursively to directories'
      }
    };

    return this.createToolHandler(
      'chezmoi_chattr',
      'Change file attributes and types',
      schema,
      async (args, context) => {
        const baseArgs = ['chattr'];
        const flagMapping = {
          recursive: '-r'
        };

        const commandArgs = this.buildArgs(baseArgs, args, flagMapping);
        
        // Add modifier and targets
        commandArgs.push(args.modifier, ...args.targets);

        return this.executeCommandWithParsing(
          commandArgs,
          (output) => {
            return {
              modifier: args.modifier,
              targets: args.targets,
              recursive: args.recursive || false,
              output: output,
              attributes_changed: this.parseAttributeChanges(args.modifier)
            };
          },
          context
        );
      }
    );
  }

  /**
   * Parse attribute changes from modifier string
   */
  private parseAttributeChanges(modifier: string): {
    action: 'add' | 'remove' | 'set';
    attributes: string[];
    types: string[];
  } {
    const result = {
      action: 'set' as 'add' | 'remove' | 'set',
      attributes: [] as string[],
      types: [] as string[]
    };

    // Handle modifiers like "+private", "-executable", "template,private"
    const modifiers = modifier.split(',').map(m => m.trim());
    
    for (const mod of modifiers) {
      if (mod.startsWith('+')) {
        result.action = 'add';
        const attr = mod.substring(1);
        if (this.isTargetType(attr)) {
          result.types.push(attr);
        } else {
          result.attributes.push(attr);
        }
      } else if (mod.startsWith('-') || mod.startsWith('no')) {
        result.action = 'remove';
        const attr = mod.startsWith('-') ? mod.substring(1) : mod.substring(2);
        if (this.isTargetType(attr)) {
          result.types.push(attr);
        } else {
          result.attributes.push(attr);
        }
      } else {
        // Plain attribute/type
        if (this.isTargetType(mod)) {
          result.types.push(mod);
        } else {
          result.attributes.push(mod);
        }
      }
    }

    return result;
  }

  /**
   * Check if a modifier refers to a target type vs attribute
   */
  private isTargetType(modifier: string): boolean {
    const targetTypes = ['create', 'modify', 'script', 'symlink'];
    return targetTypes.includes(modifier);
  }

  private createReAddTool(): ToolHandler {
    const schema = {
      targets: {
        type: 'array',
        items: { type: 'string' },
        description: 'Array of target file paths to re-add (defaults to all modified files if not specified)'
      },
      ...this.getCommonSchema()
    };

    return this.createToolHandler(
      'chezmoi_re_add',
      'Re-add modified files in the target state, preserving any encrypted attributes',
      schema,
      async (args, context) => {
        const baseArgs = ['re-add'];
        const flagMapping = {
          ...this.getCommonMapping()
        };

        const commandArgs = this.buildArgs(baseArgs, args, flagMapping);
        
        // Add target paths if specified, otherwise re-add all modified files
        if (args.targets && args.targets.length > 0) {
          commandArgs.push(...args.targets);
        }

        return this.executeCommandWithParsing(
          commandArgs,
          (output) => {
            const result = {
              targets: args.targets || ['all_modified'],
              preserve_attributes: true,
              files_processed: [] as Array<{
                path: string;
                action: 're_added' | 'already_current' | 'skipped';
                reason?: string;
              }>
            };

            // Parse output to identify processed files
            const lines = output.trim().split('\n').filter(line => line.trim());
            
            for (const line of lines) {
              const trimmed = line.trim();
              if (!trimmed) continue;

              // Try to extract file information from output
              // Format may vary, but typically shows what was re-added
              if (trimmed.includes('re-add') || trimmed.includes('added')) {
                const pathMatch = trimmed.match(/([^\s]+)$/);
                if (pathMatch) {
                  result.files_processed.push({
                    path: pathMatch[1],
                    action: 're_added'
                  });
                }
              } else if (trimmed.includes('unchanged') || trimmed.includes('current')) {
                const pathMatch = trimmed.match(/([^\s]+)$/);
                if (pathMatch) {
                  result.files_processed.push({
                    path: pathMatch[1],
                    action: 'already_current'
                  });
                }
              } else if (trimmed.includes('skip')) {
                const pathMatch = trimmed.match(/([^\s]+)$/);
                if (pathMatch) {
                  result.files_processed.push({
                    path: pathMatch[1],
                    action: 'skipped',
                    reason: 'template_or_non_file'
                  });
                }
              }
            }

            result.total_processed = result.files_processed.length;
            result.summary = {
              re_added: result.files_processed.filter(f => f.action === 're_added').length,
              already_current: result.files_processed.filter(f => f.action === 'already_current').length,
              skipped: result.files_processed.filter(f => f.action === 'skipped').length
            };

            return result;
          },
          context
        );
      }
    );
  }

  private createManageTool(): ToolHandler {
    const schema = {
      targets: {
        type: 'array',
        items: { type: 'string' },
        required: true,
        description: 'Array of target file/directory paths to start managing'
      },
      template: {
        type: 'boolean',
        description: 'Treat targets as templates'
      },
      private: {
        type: 'boolean',
        description: 'Make targets private'
      },
      executable: {
        type: 'boolean',
        description: 'Make targets executable'
      },
      exact: {
        type: 'boolean',
        description: 'Add targets as exact matches'
      },
      create: {
        type: 'boolean',
        description: 'Create parent directories if they do not exist'
      },
      recursive: {
        type: 'boolean',
        description: 'Recursively manage directory contents'
      }
    };

    return this.createToolHandler(
      'chezmoi_manage',
      'Start managing target files (alternative to add command)',
      schema,
      async (args, context) => {
        const baseArgs = ['manage'];
        const flagMapping = {
          template: '--template',
          private: '--private',
          executable: '--executable',
          exact: '--exact',
          create: '--create',
          recursive: '--recursive'
        };

        const commandArgs = this.buildArgs(baseArgs, args, flagMapping);
        commandArgs.push(...args.targets);

        return this.executeCommandWithParsing(
          commandArgs,
          (output) => {
            const result = {
              action: 'manage',
              targets: args.targets,
              flags: {
                template: args.template || false,
                private: args.private || false,
                executable: args.executable || false,
                exact: args.exact || false,
                create: args.create || false,
                recursive: args.recursive || false
              },
              files_managed: [] as Array<{
                target: string;
                source: string;
                status: 'added' | 'already_managed' | 'error';
                message: string;
              }>,
              output: output
            };

            // Parse output to identify managed files
            const lines = output.split('\n').filter(line => line.trim());
            for (let i = 0; i < args.targets.length; i++) {
              const target = args.targets[i];
              
              result.files_managed.push({
                target,
                source: `managed via chezmoi manage command`,
                status: 'added',
                message: 'File added to chezmoi management'
              });
            }

            result.summary = {
              total_requested: args.targets.length,
              successfully_managed: result.files_managed.filter(f => f.status === 'added').length,
              already_managed: result.files_managed.filter(f => f.status === 'already_managed').length,
              errors: result.files_managed.filter(f => f.status === 'error').length
            };

            return result;
          },
          context
        );
      }
    );
  }

  private createUnmanageTool(): ToolHandler {
    const schema = {
      targets: {
        type: 'array',
        items: { type: 'string' },
        required: true,
        description: 'Array of target file/directory paths to stop managing'
      }
    };

    return this.createToolHandler(
      'chezmoi_unmanage',
      'Stop managing target files (alternative to forget command)',
      schema,
      async (args, context) => {
        const baseArgs = ['unmanage'];
        const commandArgs = [...baseArgs, ...args.targets];

        return this.executeCommandWithParsing(
          commandArgs,
          (output) => {
            return {
              action: 'unmanage',
              targets: args.targets,
              files_unmanaged: args.targets.map(target => ({
                target,
                status: 'removed_from_management' as const,
                message: 'File removed from chezmoi management'
              })),
              output: output,
              summary: {
                total_requested: args.targets.length,
                successfully_unmanaged: args.targets.length,
                note: 'Files remain in target locations but are no longer managed by chezmoi'
              }
            };
          },
          context
        );
      }
    );
  }

  private createRemoveTool(): ToolHandler {
    const schema = {
      targets: {
        type: 'array',
        items: { type: 'string' },
        required: true,
        description: 'Array of target file/directory paths to remove'
      },
      force: {
        type: 'boolean',
        description: 'Force removal without confirmation'
      }
    };

    return this.createToolHandler(
      'chezmoi_rm',
      'Remove files from management and target locations',
      schema,
      async (args, context) => {
        const baseArgs = ['rm'];
        const flagMapping = {
          force: '--force'
        };

        const commandArgs = this.buildArgs(baseArgs, args, flagMapping);
        commandArgs.push(...args.targets);

        return this.executeCommandWithParsing(
          commandArgs,
          (output) => {
            return {
              action: 'remove',
              targets: args.targets,
              force: args.force || false,
              files_removed: args.targets.map(target => ({
                target,
                status: 'removed' as const,
                message: 'File removed from management and target location'
              })),
              output: output,
              summary: {
                total_requested: args.targets.length,
                successfully_removed: args.targets.length,
                warning: 'Files are permanently removed from both source and target locations'
              }
            };
          },
          context
        );
      }
    );
  }

  private createEditConfigTemplateTool(): ToolHandler {
    const schema = {};

    return this.createToolHandler(
      'chezmoi_edit_config_template',
      'Edit the configuration template',
      schema,
      async (args, context) => {
        const commandArgs = ['edit-config-template'];

        return this.executeCommandWithParsing(
          commandArgs,
          (output) => {
            return {
              action: 'edit_config_template',
              message: 'Configuration template editor launched',
              output: output,
              note: 'This command typically opens an interactive editor for the config template',
              warning: 'Changes to the config template affect the generated configuration'
            };
          },
          context
        );
      }
    );
  }

}