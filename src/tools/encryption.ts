import { BaseTool } from './base.js';
import type { ToolHandler, ExecutionContext } from '../types/index.js';

export class EncryptionTools extends BaseTool {
  getTools(): ToolHandler[] {
    return [
      this.createAgeEncryptTool(),
      this.createAgeDecryptTool()
    ];
  }

  private createAgeEncryptTool(): ToolHandler {
    const schema = {
      targets: {
        type: 'array',
        items: { type: 'string' },
        required: true,
        description: 'Array of target file paths to encrypt with age'
      },
      recipient: {
        type: 'string',
        description: 'Age recipient (public key or identity)'
      },
      recipients_file: {
        type: 'string',
        description: 'Path to file containing age recipients'
      },
      identity: {
        type: 'string',
        description: 'Path to age identity file'
      },
      passphrase: {
        type: 'boolean',
        description: 'Use passphrase-based encryption'
      }
    };

    return this.createToolHandler(
      'chezmoi_age_encrypt',
      'Encrypt files using age encryption',
      schema,
      async (args, context) => {
        const baseArgs = ['age', 'encrypt'];
        const flagMapping = {
          recipient: '--recipient',
          recipients_file: '--recipients-file',
          identity: '--identity',
          passphrase: '--passphrase'
        };

        const commandArgs = this.buildArgs(baseArgs, args, flagMapping);
        commandArgs.push(...args.targets);

        return this.executeCommandWithParsing(
          commandArgs,
          (output) => {
            const result = {
              action: 'age_encrypt',
              targets: args.targets,
              encryption_method: 'age',
              settings: {
                recipient: args.recipient || null,
                recipients_file: args.recipients_file || null,
                identity: args.identity || null,
                passphrase: args.passphrase || false
              },
              files_encrypted: args.targets.map(target => ({
                target,
                status: 'encrypted' as const,
                method: 'age',
                message: 'File encrypted with age'
              })),
              output: output,
              summary: {
                total_files: args.targets.length,
                successfully_encrypted: args.targets.length,
                encryption_type: args.passphrase ? 'passphrase' : 'recipient',
                note: 'Encrypted files are stored in chezmoi source directory'
              }
            };

            return result;
          },
          context
        );
      }
    );
  }

  private createAgeDecryptTool(): ToolHandler {
    const schema = {
      targets: {
        type: 'array',
        items: { type: 'string' },
        required: true,
        description: 'Array of encrypted target file paths to decrypt'
      },
      identity: {
        type: 'string',
        description: 'Path to age identity file for decryption'
      },
      passphrase: {
        type: 'boolean',
        description: 'Use passphrase-based decryption'
      }
    };

    return this.createToolHandler(
      'chezmoi_age_decrypt',
      'Decrypt files using age encryption',
      schema,
      async (args, context) => {
        const baseArgs = ['age', 'decrypt'];
        const flagMapping = {
          identity: '--identity',
          passphrase: '--passphrase'
        };

        const commandArgs = this.buildArgs(baseArgs, args, flagMapping);
        commandArgs.push(...args.targets);

        return this.executeCommandWithParsing(
          commandArgs,
          (output) => {
            const result = {
              action: 'age_decrypt',
              targets: args.targets,
              decryption_method: 'age',
              settings: {
                identity: args.identity || null,
                passphrase: args.passphrase || false
              },
              files_decrypted: args.targets.map(target => ({
                target,
                status: 'decrypted' as const,
                method: 'age',
                message: 'File decrypted with age'
              })),
              decrypted_content: output,
              summary: {
                total_files: args.targets.length,
                successfully_decrypted: args.targets.length,
                decryption_type: args.passphrase ? 'passphrase' : 'identity',
                note: 'Decrypted content is shown above'
              }
            };

            return result;
          },
          context
        );
      }
    );
  }
}