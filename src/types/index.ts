export interface ChezmoiResponse {
  command: string;                // Full command that was executed
  exit_code: number;              // Process exit code (0 = success)
  working_directory: string;      // Directory where command was executed
  stdout: string;                 // Raw stdout output
  stderr: string;                 // Raw stderr output
  parsed_output?: any;            // Structured data when parsing is possible
  execution_time_ms?: number;     // Command execution time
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

export interface JsonSchemaProperty {
  type: string;                        // 'string', 'number', 'boolean', 'array', 'object'
  description?: string;
  enum?: (string | number | boolean)[];
  items?: JsonSchemaProperty;          // For arrays
  properties?: Record<string, JsonSchemaProperty>; // For nested objects
  required?: string[];                 // For nested objects only
  // String validation
  minLength?: number;
  maxLength?: number;
  pattern?: string;
  format?: string;
  // Number validation  
  minimum?: number;
  maximum?: number;
  multipleOf?: number;
  // Array validation
  minItems?: number;
  maxItems?: number;
  uniqueItems?: boolean;
  // General validation
  const?: any;
  default?: any;
  // Legacy properties - removed for json-schema-library compatibility
  // These should not be used in new schemas
}

export interface ToolInputSchema {
  $schema?: string;                    // JSON Schema version identifier
  type: 'object';
  properties: Record<string, JsonSchemaProperty>;
  required?: string[];                 // Only at root level
  additionalProperties?: boolean;      // Control additional properties
  title?: string;                      // Schema title
  description?: string;                // Schema description
}

export interface ToolHandler {
  name: string;
  description: string;
  inputSchema: ToolInputSchema;
  handler: (args: Record<string, any>, context?: ExecutionContext) => Promise<ChezmoiResponse>;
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