import type { McpServer } from '@modelcontextprotocol/sdk/server/mcp.js';
import { z } from 'zod';
import { executeChezmoiCommand, executeChezmoiCommandWithParsing, buildArgs } from '../utils/tool-utils.js';
import { StatusParser } from '../parsers/status.js';
import { ListParser } from '../parsers/list.js';
import { ConfigParser } from '../parsers/config.js';
import { DataParser } from '../parsers/data.js';

/**
 * Register information tools with the MCP server
 */
export function registerInformationTools(server: McpServer) {
  // Status tool
  server.registerTool('chezmoi_status', {
    title: 'Chezmoi Status',
    description: 'Show file management status',
    inputSchema: {
      path_style: z.string().optional().describe('Control path display style'),
      exclude: z.array(z.string()).optional().describe('Exclude specific target state entry types'),
      include: z.array(z.string()).optional().describe('Include specific target state entry types'),
      init: z.boolean().optional().describe('Regenerate config file before computing target state'),
      parent_dirs: z.boolean().optional().describe('Execute on target and parent directories'),
      recursive: z.boolean().optional().describe('Recurse into subdirectories')
    },
    annotations: {
      readOnlyHint: true,
      openWorldHint: false
    }
  }, async (args) => {
    const baseArgs = ['status'];
    const flagMapping = {
      path_style: '--path-style',
      exclude: '--exclude',
      include: '--include',
      init: '--init',
      parent_dirs: '--parent-dirs',
      recursive: '--recursive'
    };

    const commandArgs = buildArgs(baseArgs, args, flagMapping);
    return executeChezmoiCommandWithParsing(commandArgs, StatusParser.parseStatus);
  });

  // List tool
  server.registerTool('chezmoi_list', {
    title: 'Chezmoi List',
    description: 'List managed files',
    inputSchema: {
      path_style: z.string().optional().describe('Control path display style'),
      exclude: z.array(z.string()).optional().describe('Exclude specific target state entry types'),
      include: z.array(z.string()).optional().describe('Include specific target state entry types'),
      init: z.boolean().optional().describe('Regenerate config file before computing target state'),
      parent_dirs: z.boolean().optional().describe('Execute on target and parent directories'),
      recursive: z.boolean().optional().describe('Recurse into subdirectories')
    },
    annotations: {
      readOnlyHint: true,
      openWorldHint: false
    }
  }, async (args) => {
    const baseArgs = ['list'];
    const flagMapping = {
      path_style: '--path-style',
      exclude: '--exclude',
      include: '--include',
      init: '--init',
      parent_dirs: '--parent-dirs',
      recursive: '--recursive'
    };

    const commandArgs = buildArgs(baseArgs, args, flagMapping);
    return executeChezmoiCommandWithParsing(commandArgs, ListParser.parseList);
  });

  // Cat-config tool
  server.registerTool('chezmoi_cat_config', {
    title: 'Chezmoi Cat Config',
    description: 'Output configuration file',
    inputSchema: {
      format: z.enum(['json', 'yaml', 'toml']).optional().describe('Output format')
    },
    annotations: {
      readOnlyHint: true,
      openWorldHint: false
    }
  }, async (args) => {
    const baseArgs = ['cat-config'];
    const flagMapping = {
      format: '--format'
    };

    const commandArgs = buildArgs(baseArgs, args, flagMapping);
    return executeChezmoiCommandWithParsing(commandArgs, ConfigParser.parseConfig);
  });

  // Data tool
  server.registerTool('chezmoi_data', {
    title: 'Chezmoi Data',
    description: 'Output template data available to templates',
    inputSchema: {
      format: z.enum(['json', 'yaml', 'toml']).optional().describe('Output format')
    },
    annotations: {
      readOnlyHint: true,
      openWorldHint: false
    }
  }, async (args) => {
    const baseArgs = ['data'];
    const flagMapping = {
      format: '--format'
    };

    const commandArgs = buildArgs(baseArgs, args, flagMapping);
    return executeChezmoiCommandWithParsing(commandArgs, DataParser.parseData);
  });

  // Version tool (simple, no parsing needed)
  server.registerTool('chezmoi_version', {
    title: 'Chezmoi Version',
    description: 'Display chezmoi version information',
    inputSchema: {},
    annotations: {
      readOnlyHint: true,
      openWorldHint: false
    }
  }, async () => {
    return executeChezmoiCommand(['--version']);
  });

  // Doctor tool (simple, no parsing needed)
  server.registerTool('chezmoi_doctor', {
    title: 'Chezmoi Doctor',
    description: 'Check for potential problems',
    inputSchema: {},
    annotations: {
      readOnlyHint: true,
      openWorldHint: false
    }
  }, async () => {
    return executeChezmoiCommand(['doctor']);
  });
}