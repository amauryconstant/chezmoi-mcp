import type { McpServer } from '@modelcontextprotocol/sdk/server/mcp.js';
import { z } from 'zod';
import { executeChezmoiCommand, buildArgs } from '../utils/tool-utils.js';

/**
 * Register utility tools with the MCP server
 */
export function registerUtilityTools(server: McpServer) {
  // Archive tool
  server.registerTool('chezmoi_archive', {
    title: 'Chezmoi Archive',
    description: 'Generate a tar archive of the target state',
    inputSchema: {
      output: z.string().optional().describe('Output file path'),
      format: z.enum(['tar', 'tar.gz', 'zip']).optional().describe('Archive format'),
      gzip: z.boolean().optional().describe('Compress with gzip'),
      exclude: z.array(z.string()).optional().describe('Exclude specific target state entry types'),
      include: z.array(z.string()).optional().describe('Include specific target state entry types'),
      recursive: z.boolean().optional().describe('Recurse into subdirectories')
    },
    annotations: {
      readOnlyHint: false,
      destructiveHint: false,
      idempotentHint: false,
      openWorldHint: false
    }
  }, async (args) => {
    const baseArgs = ['archive'];
    const flagMapping = {
      output: '--output',
      format: '--format',
      gzip: '--gzip',
      exclude: '--exclude',
      include: '--include',
      recursive: '--recursive'
    };

    const commandArgs = buildArgs(baseArgs, args, flagMapping);
    return executeChezmoiCommand(commandArgs);
  });

  // Completion tool
  server.registerTool('chezmoi_completion', {
    title: 'Chezmoi Completion',
    description: 'Generate shell completion script',
    inputSchema: {
      shell: z.enum(['bash', 'zsh', 'fish', 'powershell']).describe('Shell to generate completions for')
    },
    annotations: {
      readOnlyHint: true,
      openWorldHint: false
    }
  }, async (args) => {
    const commandArgs = ['completion'];
    
    if (args.shell) {
      commandArgs.push(args.shell);
    }

    return executeChezmoiCommand(commandArgs);
  });

  // Decrypt tool
  server.registerTool('chezmoi_decrypt', {
    title: 'Chezmoi Decrypt',
    description: 'Decrypt file or stdin',
    inputSchema: {
      targets: z.array(z.string()).optional().describe('Files to decrypt')
    },
    annotations: {
      readOnlyHint: true,
      openWorldHint: false
    }
  }, async (args) => {
    const commandArgs = ['decrypt'];
    
    if (args.targets && args.targets.length > 0) {
      commandArgs.push(...args.targets);
    }

    return executeChezmoiCommand(commandArgs);
  });

  // Encrypt tool
  server.registerTool('chezmoi_encrypt', {
    title: 'Chezmoi Encrypt',
    description: 'Encrypt file or stdin',
    inputSchema: {
      targets: z.array(z.string()).optional().describe('Files to encrypt')
    },
    annotations: {
      readOnlyHint: false,
      destructiveHint: false,
      idempotentHint: false,
      openWorldHint: false
    }
  }, async (args) => {
    const commandArgs = ['encrypt'];
    
    if (args.targets && args.targets.length > 0) {
      commandArgs.push(...args.targets);
    }

    return executeChezmoiCommand(commandArgs);
  });

  // Execute-template tool
  server.registerTool('chezmoi_execute_template', {
    title: 'Chezmoi Execute Template',
    description: 'Execute the given template',
    inputSchema: {
      template: z.string().describe('Template string to execute'),
      init: z.boolean().optional().describe('Include .chezmoi template variables'),
      promptbool: z.record(z.boolean()).optional().describe('Prompt for boolean values'),
      promptint: z.record(z.number()).optional().describe('Prompt for integer values'),
      promptstring: z.record(z.string()).optional().describe('Prompt for string values')
    },
    annotations: {
      readOnlyHint: true,
      openWorldHint: false
    }
  }, async (args) => {
    const baseArgs = ['execute-template'];
    const flagMapping = {
      init: '--init',
      promptbool: (value: Record<string, boolean>) => {
        const flags: string[] = [];
        for (const [key, val] of Object.entries(value)) {
          flags.push('--promptbool', `${key}=${val}`);
        }
        return flags;
      },
      promptint: (value: Record<string, number>) => {
        const flags: string[] = [];
        for (const [key, val] of Object.entries(value)) {
          flags.push('--promptint', `${key}=${val}`);
        }
        return flags;
      },
      promptstring: (value: Record<string, string>) => {
        const flags: string[] = [];
        for (const [key, val] of Object.entries(value)) {
          flags.push('--promptstring', `${key}=${val}`);
        }
        return flags;
      }
    };

    const commandArgs = buildArgs(baseArgs, args, flagMapping);
    
    if (args.template) {
      commandArgs.push(args.template);
    }

    return executeChezmoiCommand(commandArgs);
  });

  // Generate tool
  server.registerTool('chezmoi_generate', {
    title: 'Chezmoi Generate',
    description: 'Generate shell completion script',
    inputSchema: {
      shell: z.enum(['bash', 'zsh', 'fish', 'powershell']).describe('Shell to generate completions for')
    },
    annotations: {
      readOnlyHint: true,
      openWorldHint: false
    }
  }, async (args) => {
    const commandArgs = ['generate'];
    
    if (args.shell) {
      commandArgs.push(args.shell);
    }

    return executeChezmoiCommand(commandArgs);
  });

  // Help tool
  server.registerTool('chezmoi_help', {
    title: 'Chezmoi Help',
    description: 'Display help information',
    inputSchema: {
      command: z.string().optional().describe('Command to get help for')
    },
    annotations: {
      readOnlyHint: true,
      openWorldHint: false
    }
  }, async (args) => {
    const commandArgs = ['help'];
    
    if (args.command) {
      commandArgs.push(args.command);
    }

    return executeChezmoiCommand(commandArgs);
  });

  // Merge tool
  server.registerTool('chezmoi_merge', {
    title: 'Chezmoi Merge',
    description: 'Perform a three-way merge between the destination state, source state, and target state',
    inputSchema: {
      targets: z.array(z.string()).describe('Targets to merge'),
      init: z.boolean().optional().describe('Regenerate config file before merging'),
      recursive: z.boolean().optional().describe('Recurse into subdirectories')
    },
    annotations: {
      readOnlyHint: false,
      destructiveHint: false,
      idempotentHint: false,
      openWorldHint: false
    }
  }, async (args) => {
    const baseArgs = ['merge'];
    const flagMapping = {
      init: '--init',
      recursive: '--recursive'
    };

    const commandArgs = buildArgs(baseArgs, args, flagMapping);
    
    if (args.targets && args.targets.length > 0) {
      commandArgs.push(...args.targets);
    }

    return executeChezmoiCommand(commandArgs);
  });
}