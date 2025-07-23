import type { McpServer } from '@modelcontextprotocol/sdk/server/mcp.js';
import { z } from 'zod';
import { executeChezmoiCommand, buildArgs } from '../utils/tool-utils.js';

/**
 * Register file management tools with the MCP server
 */
export function registerFileManagementTools(server: McpServer) {
  // Add tool
  server.registerTool('chezmoi_add', {
    title: 'Chezmoi Add',
    description: 'Add files to chezmoi management',
    inputSchema: {
      targets: z.array(z.string()).describe('Array of target file/directory paths'),
      autotemplate: z.boolean().optional().describe('Automatically generate templates by replacing config variable values'),
      create: z.boolean().optional().describe('Add files that should exist, regardless of contents'),
      encrypt: z.boolean().optional().describe('Encrypt files using defined encryption method'),
      exact: z.boolean().optional().describe('Set exact attribute on added directories'),
      follow: z.boolean().optional().describe('Add symlink target instead of symlink'),
      force: z.boolean().optional().describe('Add targets even if overwriting source template'),
      template: z.boolean().optional().describe('Set template attribute on added files/symlinks'),
      exclude: z.array(z.string()).optional().describe('Exclude specific target state entry types'),
      include: z.array(z.string()).optional().describe('Include specific target state entry types'),
      recursive: z.boolean().optional().describe('Recurse into subdirectories')
    },
    annotations: {
      readOnlyHint: false,
      destructiveHint: false,
      idempotentHint: true,
      openWorldHint: false
    }
  }, async (args) => {
    const baseArgs = ['add'];
    const flagMapping = {
      autotemplate: '--autotemplate',
      create: '--create',
      encrypt: '--encrypt',
      exact: '--exact',
      follow: '--follow',
      force: '--force',
      template: '--template',
      exclude: '--exclude',
      include: '--include',
      recursive: '--recursive'
    };

    const commandArgs = buildArgs(baseArgs, args, flagMapping);
    
    if (args.targets && args.targets.length > 0) {
      commandArgs.push(...args.targets);
    }

    return executeChezmoiCommand(commandArgs);
  });

  // Apply tool
  server.registerTool('chezmoi_apply', {
    title: 'Chezmoi Apply',
    description: 'Update the destination directory to match the target state',
    inputSchema: {
      targets: z.array(z.string()).optional().describe('Specific targets to apply'),
      dry_run: z.boolean().optional().describe('Preview changes without applying them'),
      force: z.boolean().optional().describe('Apply changes without confirmation'),
      exclude: z.array(z.string()).optional().describe('Exclude specific target state entry types'),
      include: z.array(z.string()).optional().describe('Include specific target state entry types'),
      recursive: z.boolean().optional().describe('Recurse into subdirectories')
    },
    annotations: {
      readOnlyHint: false,
      destructiveHint: true,
      idempotentHint: false,
      openWorldHint: false
    }
  }, async (args) => {
    const baseArgs = ['apply'];
    const flagMapping = {
      dry_run: '--dry-run',
      force: '--force',
      exclude: '--exclude',
      include: '--include',
      recursive: '--recursive'
    };

    const commandArgs = buildArgs(baseArgs, args, flagMapping);
    
    if (args.targets && args.targets.length > 0) {
      commandArgs.push(...args.targets);
    }

    return executeChezmoiCommand(commandArgs);
  });

  // Diff tool
  server.registerTool('chezmoi_diff', {
    title: 'Chezmoi Diff',
    description: 'Display differences between target state and destination state',
    inputSchema: {
      targets: z.array(z.string()).optional().describe('Specific targets to diff'),
      format: z.string().optional().describe('Output format for differences'),
      exclude: z.array(z.string()).optional().describe('Exclude specific target state entry types'),
      include: z.array(z.string()).optional().describe('Include specific target state entry types'),
      recursive: z.boolean().optional().describe('Recurse into subdirectories')
    },
    annotations: {
      readOnlyHint: true,
      openWorldHint: false
    }
  }, async (args) => {
    const baseArgs = ['diff'];
    const flagMapping = {
      format: '--format',
      exclude: '--exclude',
      include: '--include',
      recursive: '--recursive'
    };

    const commandArgs = buildArgs(baseArgs, args, flagMapping);
    
    if (args.targets && args.targets.length > 0) {
      commandArgs.push(...args.targets);
    }

    return executeChezmoiCommand(commandArgs);
  });

  // Edit tool
  server.registerTool('chezmoi_edit', {
    title: 'Chezmoi Edit',
    description: 'Edit the source state of a target',
    inputSchema: {
      targets: z.array(z.string()).describe('Target files to edit'),
      apply: z.boolean().optional().describe('Apply changes after editing'),
      diff: z.boolean().optional().describe('Print diff after editing'),
      hardlink: z.boolean().optional().describe('Use hardlinks for identical files')
    },
    annotations: {
      readOnlyHint: false,
      destructiveHint: false,
      idempotentHint: false,
      openWorldHint: false
    }
  }, async (args) => {
    const baseArgs = ['edit'];
    const flagMapping = {
      apply: '--apply',
      diff: '--diff',
      hardlink: '--hardlink'
    };

    const commandArgs = buildArgs(baseArgs, args, flagMapping);
    
    if (args.targets && args.targets.length > 0) {
      commandArgs.push(...args.targets);
    }

    return executeChezmoiCommand(commandArgs);
  });

  // Forget tool
  server.registerTool('chezmoi_forget', {
    title: 'Chezmoi Forget',
    description: 'Remove a target from the source state',
    inputSchema: {
      targets: z.array(z.string()).describe('Targets to forget')
    },
    annotations: {
      readOnlyHint: false,
      destructiveHint: true,
      idempotentHint: true,
      openWorldHint: false
    }
  }, async (args) => {
    const commandArgs = ['forget'];
    
    if (args.targets && args.targets.length > 0) {
      commandArgs.push(...args.targets);
    }

    return executeChezmoiCommand(commandArgs);
  });

  // Manage tool
  server.registerTool('chezmoi_manage', {
    title: 'Chezmoi Manage',
    description: 'Start managing target files',
    inputSchema: {
      targets: z.array(z.string()).describe('Targets to start managing'),
      template: z.boolean().optional().describe('Add as templates'),
      exact: z.boolean().optional().describe('Add as exact matches')
    },
    annotations: {
      readOnlyHint: false,
      destructiveHint: false,
      idempotentHint: true,
      openWorldHint: false
    }
  }, async (args) => {
    const baseArgs = ['manage'];
    const flagMapping = {
      template: '--template',
      exact: '--exact'
    };

    const commandArgs = buildArgs(baseArgs, args, flagMapping);
    
    if (args.targets && args.targets.length > 0) {
      commandArgs.push(...args.targets);
    }

    return executeChezmoiCommand(commandArgs);
  });

  // Unmanage tool
  server.registerTool('chezmoi_unmanage', {
    title: 'Chezmoi Unmanage',
    description: 'Stop managing target files',
    inputSchema: {
      targets: z.array(z.string()).describe('Targets to stop managing')
    },
    annotations: {
      readOnlyHint: false,
      destructiveHint: true,
      idempotentHint: true,
      openWorldHint: false
    }
  }, async (args) => {
    const commandArgs = ['unmanage'];
    
    if (args.targets && args.targets.length > 0) {
      commandArgs.push(...args.targets);
    }

    return executeChezmoiCommand(commandArgs);
  });
}