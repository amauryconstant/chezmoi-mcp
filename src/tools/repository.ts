import type { McpServer } from '@modelcontextprotocol/sdk/server/mcp.js';
import { z } from 'zod';
import { executeChezmoiCommand, buildArgs } from '../utils/tool-utils.js';

/**
 * Register repository tools with the MCP server
 */
export function registerRepositoryTools(server: McpServer) {
  // Init tool
  server.registerTool('chezmoi_init', {
    title: 'Chezmoi Init',
    description: 'Setup the source directory and update the destination directory to match the target state',
    inputSchema: {
      repository: z.string().optional().describe('Clone and setup from this git repository'),
      apply: z.boolean().optional().describe('Update destination directory after init'),
      branch: z.string().optional().describe('Set the branch when cloning from a git repository'),
      config_path: z.string().optional().describe('Path to write the config file'),
      data: z.boolean().optional().describe('Include existing template data'),
      depth: z.number().optional().describe('Clone depth for git repository'),
      force: z.boolean().optional().describe('Force init even if already initialized'),
      one_shot: z.boolean().optional().describe('Run in one-shot mode'),
      purge: z.boolean().optional().describe('Purge config and data directories'),
      purge_binary: z.boolean().optional().describe('Purge binary files')
    },
    annotations: {
      readOnlyHint: false,
      destructiveHint: false,
      idempotentHint: false,
      openWorldHint: true
    }
  }, async (args) => {
    const baseArgs = ['init'];
    const flagMapping = {
      apply: '--apply',
      branch: '--branch',
      config_path: '--config-path',
      data: '--data',
      depth: '--depth',
      force: '--force',
      one_shot: '--one-shot',
      purge: '--purge',
      purge_binary: '--purge-binary'
    };

    const commandArgs = buildArgs(baseArgs, args, flagMapping);
    
    if (args.repository) {
      commandArgs.push(args.repository);
    }

    return executeChezmoiCommand(commandArgs);
  });

  // Update tool
  server.registerTool('chezmoi_update', {
    title: 'Chezmoi Update',
    description: 'Pull changes from the source VCS and apply any changes',
    inputSchema: {
      apply: z.boolean().optional().describe('Apply changes after updating'),
      recurse_submodules: z.boolean().optional().describe('Update git submodules recursively')
    },
    annotations: {
      readOnlyHint: false,
      destructiveHint: false,
      idempotentHint: false,
      openWorldHint: true
    }
  }, async (args) => {
    const baseArgs = ['update'];
    const flagMapping = {
      apply: '--apply',
      recurse_submodules: '--recurse-submodules'
    };

    const commandArgs = buildArgs(baseArgs, args, flagMapping);
    return executeChezmoiCommand(commandArgs);
  });

  // Git tool
  server.registerTool('chezmoi_git', {
    title: 'Chezmoi Git',
    description: 'Run git command in the source directory',
    inputSchema: {
      git_args: z.array(z.string()).describe('Git command arguments')
    },
    annotations: {
      readOnlyHint: false,
      destructiveHint: false,
      idempotentHint: false,
      openWorldHint: true
    }
  }, async (args) => {
    const commandArgs = ['git'];
    
    if (args.git_args && args.git_args.length > 0) {
      commandArgs.push(...args.git_args);
    }

    return executeChezmoiCommand(commandArgs);
  });

  // Source-path tool
  server.registerTool('chezmoi_source_path', {
    title: 'Chezmoi Source Path',
    description: 'Print the source path of targets',
    inputSchema: {
      targets: z.array(z.string()).optional().describe('Target paths to get source paths for')
    },
    annotations: {
      readOnlyHint: true,
      openWorldHint: false
    }
  }, async (args) => {
    const commandArgs = ['source-path'];
    
    if (args.targets && args.targets.length > 0) {
      commandArgs.push(...args.targets);
    }

    return executeChezmoiCommand(commandArgs);
  });

  // Target-path tool
  server.registerTool('chezmoi_target_path', {
    title: 'Chezmoi Target Path',
    description: 'Print the target path of source files',
    inputSchema: {
      sources: z.array(z.string()).optional().describe('Source paths to get target paths for')
    },
    annotations: {
      readOnlyHint: true,
      openWorldHint: false
    }
  }, async (args) => {
    const commandArgs = ['target-path'];
    
    if (args.sources && args.sources.length > 0) {
      commandArgs.push(...args.sources);
    }

    return executeChezmoiCommand(commandArgs);
  });
}