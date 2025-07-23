import type { McpServer } from '@modelcontextprotocol/sdk/server/mcp.js';
import { z } from 'zod';
import { executeChezmoiCommand, buildArgs } from '../utils/tool-utils.js';

/**
 * Register encryption tools with the MCP server
 */
export function registerEncryptionTools(server: McpServer) {
  // Age encrypt tool
  server.registerTool('chezmoi_age_encrypt', {
    title: 'Age Encrypt',
    description: 'Encrypt files using age encryption',
    inputSchema: {
      targets: z.array(z.string()).describe('Array of target file paths to encrypt with age'),
      recipient: z.string().optional().describe('Age recipient (public key or identity)'),
      recipients_file: z.string().optional().describe('Path to file containing age recipients'),
      identity: z.string().optional().describe('Path to age identity file'),
      passphrase: z.boolean().optional().describe('Use passphrase-based encryption')
    },
    annotations: {
      readOnlyHint: false,
      destructiveHint: false,
      idempotentHint: false,
      openWorldHint: false
    }
  }, async (args) => {
    const baseArgs = ['age', 'encrypt'];
    const flagMapping = {
      recipient: '--recipient',
      recipients_file: '--recipients-file',
      identity: '--identity',
      passphrase: '--passphrase'
    };

    const commandArgs = buildArgs(baseArgs, args, flagMapping);
    
    // Add targets at the end
    if (args.targets && args.targets.length > 0) {
      commandArgs.push(...args.targets);
    }

    return executeChezmoiCommand(commandArgs);
  });

  // Age decrypt tool
  server.registerTool('chezmoi_age_decrypt', {
    title: 'Age Decrypt',
    description: 'Decrypt files using age encryption',
    inputSchema: {
      targets: z.array(z.string()).describe('Array of target file paths to decrypt with age'),
      identity: z.string().optional().describe('Path to age identity file'),
      passphrase: z.boolean().optional().describe('Use passphrase for decryption')
    },
    annotations: {
      readOnlyHint: true,
      openWorldHint: false
    }
  }, async (args) => {
    const baseArgs = ['age', 'decrypt'];
    const flagMapping = {
      identity: '--identity',
      passphrase: '--passphrase'
    };

    const commandArgs = buildArgs(baseArgs, args, flagMapping);
    
    // Add targets at the end
    if (args.targets && args.targets.length > 0) {
      commandArgs.push(...args.targets);
    }

    return executeChezmoiCommand(commandArgs);
  });
}