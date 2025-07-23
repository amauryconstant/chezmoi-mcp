export type {
  Tool,
  CallToolResult,
  TextContent,
  ContentBlock,
} from "@modelcontextprotocol/sdk/types.js";

export interface ChezmoiResponse {
  command: string;
  exit_code: number;
  working_directory: string;
  stdout: string;
  stderr: string;
  parsed_output?: any;
  execution_time_ms?: number;
}

export interface ExecutionContext {
  working_directory?: string;
  timeout_ms?: number;
  env?: Record<string, string>;
}

export interface CommandResult {
  success: boolean;
  exit_code: number;
  stdout: string;
  stderr: string;
  execution_time_ms: number;
}

export interface ParsedStatusEntry {
  path: string;
  source_status: string;
  target_status: string;
}

export interface ParsedListEntry {
  path: string;
  type: string;
  managed: boolean;
}

export interface ParsedConfig {
  sourceDir?: string;
  destDir?: string;
  encryption?: string;
  [key: string]: any;
}
