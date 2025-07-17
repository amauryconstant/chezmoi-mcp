import type { ChezmoiResponse, CommandResult } from '../types/index.js';

export class ResponseFormatter {
  /**
   * Format a command result into a ChezmoiResponse
   */
  static formatResponse(
    command: string,
    result: CommandResult,
    workingDirectory: string,
    parsedOutput?: any
  ): ChezmoiResponse {
    return {
      command,
      exit_code: result.exit_code,
      working_directory: workingDirectory,
      stdout: result.stdout,
      stderr: result.stderr,
      execution_time_ms: result.execution_time_ms,
      ...(parsedOutput && { parsed_output: parsedOutput })
    };
  }

  /**
   * Create an error response for validation failures
   */
  static createErrorResponse(
    command: string,
    error: string,
    workingDirectory: string = process.cwd()
  ): ChezmoiResponse {
    return {
      command,
      exit_code: -1,
      working_directory: workingDirectory,
      stdout: '',
      stderr: `Validation error: ${error}`,
      execution_time_ms: 0
    };
  }

  /**
   * Create an error response for execution failures
   */
  static createExecutionErrorResponse(
    command: string,
    error: Error,
    workingDirectory: string = process.cwd()
  ): ChezmoiResponse {
    return {
      command,
      exit_code: -1,
      working_directory: workingDirectory,
      stdout: '',
      stderr: `Execution error: ${error.message}`,
      execution_time_ms: 0
    };
  }

  /**
   * Create a unified error response that follows the same structure as successful responses
   */
  static createUnifiedErrorResponse(
    command: string,
    error: string,
    workingDirectory: string = process.cwd(),
    errorType: 'validation' | 'execution' = 'execution'
  ): ChezmoiResponse {
    return {
      command,
      exit_code: -1,
      working_directory: workingDirectory,
      stdout: '',
      stderr: `${errorType === 'validation' ? 'Validation' : 'Execution'} error: ${error}`,
      execution_time_ms: 0,
      parsed_output: {
        error: true,
        error_type: errorType,
        message: error
      }
    };
  }
}