export interface ChezmoiResponse {
  command: string;                // Full command that was executed
  exit_code: number;              // Process exit code (0 = success)
  working_directory: string;      // Directory where command was executed
  stdout: string;                 // Raw stdout output
  stderr: string;                 // Raw stderr output
  parsed_output?: any;            // Structured data when parsing is possible
  execution_time_ms?: number;     // Command execution time
}

export interface ChezmoiTool {
  name: string;                   // Tool name (e.g., "chezmoi_add")
  description: string;            // Human-readable description
  inputSchema: {                  // JSON schema for parameters
    type: "object";
    properties: Record<string, any>;
    required: string[];
  };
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

export interface ToolHandler {
  name: string;
  description: string;
  inputSchema: Record<string, any>;
  handler: (args: any, context?: ExecutionContext) => Promise<ChezmoiResponse>;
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