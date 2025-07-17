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
      this.createCdTool()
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
        const validation = this.validateParameters(args, schema);
        if (!validation.valid) {
          return this.createErrorResponse('chezmoi completion', validation.error!, context?.working_directory);
        }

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
        const validation = this.validateParameters(args, schema);
        if (!validation.valid) {
          return this.createErrorResponse('chezmoi encrypt', validation.error!, context?.working_directory);
        }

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
        const validation = this.validateParameters(args, schema);
        if (!validation.valid) {
          return this.createErrorResponse('chezmoi decrypt', validation.error!, context?.working_directory);
        }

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
        const validation = this.validateParameters(args, schema);
        if (!validation.valid) {
          return this.createErrorResponse('chezmoi generate', validation.error!, context?.working_directory);
        }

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
        const validation = this.validateParameters(args, schema);
        if (!validation.valid) {
          return this.createErrorResponse('chezmoi merge', validation.error!, context?.working_directory);
        }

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
        const validation = this.validateParameters(args, schema);
        if (!validation.valid) {
          return this.createErrorResponse('chezmoi secret', validation.error!, context?.working_directory);
        }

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