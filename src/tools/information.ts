import { BaseTool } from './base.js';
import { StatusParser } from '../parsers/status.js';
import { ListParser } from '../parsers/list.js';
import { ConfigParser } from '../parsers/config.js';
import type { ToolHandler, ExecutionContext } from '../types/index.js';

export class InformationTools extends BaseTool {
  getTools(): ToolHandler[] {
    return [
      this.createStatusTool(),
      this.createListTool(),
      this.createCatConfigTool(),
      this.createSourcePathTool(),
      this.createTargetPathTool(),
      this.createDoctorTool()
    ];
  }

  private createStatusTool(): ToolHandler {
    const schema = {
      path_style: {
        type: 'string',
        description: 'Control path display style'
      },
      ...this.getCommonSchema()
    };

    return this.createToolHandler(
      'chezmoi_status',
      'Show file management status',
      schema,
      async (args, context) => {
        const validation = this.validateParameters(args, schema);
        if (!validation.valid) {
          return this.createErrorResponse('chezmoi status', validation.error!, context?.working_directory);
        }

        const baseArgs = ['status'];
        const flagMapping = {
          path_style: '--path-style',
          ...this.getCommonMapping()
        };

        const commandArgs = this.buildArgs(baseArgs, args, flagMapping);

        return this.executeCommandWithParsing(
          commandArgs,
          StatusParser.parseStatus,
          context
        );
      }
    );
  }

  private createListTool(): ToolHandler {
    const schema = {
      path_style: {
        type: 'string',
        description: 'Control path display style'
      },
      ...this.getCommonSchema()
    };

    return this.createToolHandler(
      'chezmoi_list',
      'List managed files',
      schema,
      async (args, context) => {
        const validation = this.validateParameters(args, schema);
        if (!validation.valid) {
          return this.createErrorResponse('chezmoi list', validation.error!, context?.working_directory);
        }

        const baseArgs = ['list'];
        const flagMapping = {
          path_style: '--path-style',
          ...this.getCommonMapping()
        };

        const commandArgs = this.buildArgs(baseArgs, args, flagMapping);

        return this.executeCommandWithParsing(
          commandArgs,
          ListParser.parseList,
          context
        );
      }
    );
  }

  private createCatConfigTool(): ToolHandler {
    const schema = {
      format: {
        type: 'string',
        enum: ['json', 'yaml', 'toml'],
        description: 'Output format'
      }
    };

    return this.createToolHandler(
      'chezmoi_cat_config',
      'View configuration',
      schema,
      async (args, context) => {
        const validation = this.validateParameters(args, schema);
        if (!validation.valid) {
          return this.createErrorResponse('chezmoi cat-config', validation.error!, context?.working_directory);
        }

        const baseArgs = ['cat-config'];
        const flagMapping = {
          format: '--format'
        };

        const commandArgs = this.buildArgs(baseArgs, args, flagMapping);

        return this.executeCommandWithParsing(
          commandArgs,
          (output) => ConfigParser.parseConfig(output, args.format || 'json'),
          context
        );
      }
    );
  }

  private createSourcePathTool(): ToolHandler {
    const schema = {
      targets: {
        type: 'array',
        items: { type: 'string' },
        required: true,
        description: 'Array of target file paths'
      }
    };

    return this.createToolHandler(
      'chezmoi_source_path',
      'Get source path for target files',
      schema,
      async (args, context) => {
        const validation = this.validateParameters(args, schema);
        if (!validation.valid) {
          return this.createErrorResponse('chezmoi source-path', validation.error!, context?.working_directory);
        }

        const commandArgs = ['source-path', ...args.targets];

        return this.executeCommandWithParsing(
          commandArgs,
          (output) => {
            const lines = output.trim().split('\n').filter(line => line.trim() !== '');
            return lines.map((line, index) => ({
              target: args.targets[index],
              source: line.trim()
            }));
          },
          context
        );
      }
    );
  }

  private createTargetPathTool(): ToolHandler {
    const schema = {
      targets: {
        type: 'array',
        items: { type: 'string' },
        required: true,
        description: 'Array of source file paths'
      }
    };

    return this.createToolHandler(
      'chezmoi_target_path',
      'Get target path for source files',
      schema,
      async (args, context) => {
        const validation = this.validateParameters(args, schema);
        if (!validation.valid) {
          return this.createErrorResponse('chezmoi target-path', validation.error!, context?.working_directory);
        }

        const commandArgs = ['target-path', ...args.targets];

        return this.executeCommandWithParsing(
          commandArgs,
          (output) => {
            const lines = output.trim().split('\n').filter(line => line.trim() !== '');
            return lines.map((line, index) => ({
              source: args.targets[index],
              target: line.trim()
            }));
          },
          context
        );
      }
    );
  }

  private createDoctorTool(): ToolHandler {
    const schema = {};

    return this.createToolHandler(
      'chezmoi_doctor',
      'Run system diagnostics',
      schema,
      async (args, context) => {
        const commandArgs = ['doctor'];

        return this.executeCommandWithParsing(
          commandArgs,
          (output) => {
            const lines = output.trim().split('\n');
            const diagnostics = {
              checks: [] as Array<{
                name: string;
                status: 'ok' | 'warning' | 'error';
                message: string;
              }>,
              summary: {
                total: 0,
                ok: 0,
                warnings: 0,
                errors: 0
              }
            };

            for (const line of lines) {
              const trimmed = line.trim();
              if (!trimmed) continue;

              let status: 'ok' | 'warning' | 'error' = 'ok';
              let message = trimmed;

              if (trimmed.toLowerCase().includes('warning')) {
                status = 'warning';
                diagnostics.summary.warnings++;
              } else if (trimmed.toLowerCase().includes('error')) {
                status = 'error';
                diagnostics.summary.errors++;
              } else {
                diagnostics.summary.ok++;
              }

              diagnostics.checks.push({
                name: `Check ${diagnostics.checks.length + 1}`,
                status,
                message
              });
            }

            diagnostics.summary.total = diagnostics.checks.length;
            return diagnostics;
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