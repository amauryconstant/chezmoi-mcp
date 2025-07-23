import { CommandExecutor } from './executor.js';
import { ResponseFormatter } from './response.js';
import type { ChezmoiResponse, ExecutionContext, CallToolResult, TextContent } from '../types/index.js';

/**
 * Execute a chezmoi command and return a CallToolResult
 */
export async function executeChezmoiCommand(
  args: string[],
  context?: ExecutionContext
): Promise<CallToolResult> {
  const workingDir = context?.working_directory || process.cwd();
  const command = `chezmoi ${args.join(' ')}`;

  try {
    // Validate command arguments
    const validation = CommandExecutor.validateArgs(args);
    if (!validation.valid) {
      return createErrorResponse(command, validation.error!, workingDir);
    }

    // Execute the command
    const result = await CommandExecutor.execute(args, context);
    
    // Format response
    const chezmoiResponse = ResponseFormatter.formatResponse(command, result, workingDir);
    return formatResponse(chezmoiResponse);
  } catch (error) {
    const chezmoiResponse = ResponseFormatter.createExecutionErrorResponse(
      command,
      error instanceof Error ? error : new Error(String(error)),
      workingDir
    );
    return formatResponse(chezmoiResponse);
  }
}

/**
 * Execute a chezmoi command with output parsing
 */
export async function executeChezmoiCommandWithParsing<T>(
  args: string[],
  parser: (output: string) => T | null,
  context?: ExecutionContext
): Promise<CallToolResult> {
  const response = await executeChezmoiCommand(args, context);
  
  // Try to parse the response if it's successful
  try {
    const responseContent = response.content?.[0];
    if (responseContent?.type === 'text') {
      const chezmoiResponse = JSON.parse(responseContent.text) as ChezmoiResponse;
      
      if (chezmoiResponse.exit_code === 0 && chezmoiResponse.stdout) {
        try {
          const parsed = parser(chezmoiResponse.stdout);
          if (parsed !== null) {
            chezmoiResponse.parsed_output = parsed;
            return formatResponse(chezmoiResponse);
          }
        } catch (error) {
          // Parsing failed, but keep the raw output
          console.error(`Parse error for command ${chezmoiResponse.command}:`, error);
        }
      }
    }
  } catch (error) {
    // JSON parsing failed, return original response
    console.error('Failed to parse response for parsing:', error);
  }
  
  return response;
}

/**
 * Convert ChezmoiResponse to CallToolResult format
 */
export function formatResponse(response: ChezmoiResponse): CallToolResult {
  const text = JSON.stringify(response, null, 2);
  const content: TextContent = {
    type: 'text',
    text
  };
  
  return {
    content: [content]
  };
}

/**
 * Create an error response in CallToolResult format
 */
export function createErrorResponse(
  command: string, 
  error: string, 
  workingDirectory?: string
): CallToolResult {
  const chezmoiResponse = ResponseFormatter.createErrorResponse(
    command, 
    error, 
    workingDirectory || process.cwd()
  );
  return formatResponse(chezmoiResponse);
}

/**
 * Build command arguments from parameters with validation
 */
export function buildArgs(
  baseArgs: string[], 
  params: any, 
  mapping: Record<string, string | ((value: any) => string[])>
): string[] {
  const args = [...baseArgs];

  for (const [param, flag] of Object.entries(mapping)) {
    const value = params[param];
    if (value === undefined) continue;

    if (typeof flag === 'function') {
      const additionalArgs = flag(value);
      // Validate each additional argument
      for (const arg of additionalArgs) {
        const validation = CommandExecutor.validateArgs([arg]);
        if (!validation.valid) {
          throw new Error(`Invalid argument generated from ${param}: ${validation.error}`);
        }
      }
      args.push(...additionalArgs);
    } else if (typeof value === 'boolean') {
      if (value) {
        args.push(flag);
      }
    } else if (Array.isArray(value)) {
      for (const item of value) {
        const itemStr = String(item);
        const validation = CommandExecutor.validateArgs([itemStr]);
        if (!validation.valid) {
          throw new Error(`Invalid array item in ${param}: ${validation.error}`);
        }
        args.push(flag, itemStr);
      }
    } else {
      const valueStr = String(value);
      const validation = CommandExecutor.validateArgs([valueStr]);
      if (!validation.valid) {
        throw new Error(`Invalid value for ${param}: ${validation.error}`);
      }
      args.push(flag, valueStr);
    }
  }

  return args;
}