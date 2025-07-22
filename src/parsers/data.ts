/**
 * Parser for chezmoi data command output
 * Handles both JSON and YAML template data formats
 */
export class DataParser {
  /**
   * Parse template data output from chezmoi data command
   */
  static parseData(output: string, format: 'json' | 'yaml' = 'json'): any {
    if (!output || output.trim() === '') {
      return {};
    }

    try {
      if (format === 'json') {
        return JSON.parse(output);
      } else if (format === 'yaml') {
        // For YAML, we'll parse it as a structured object
        // Note: This is a simple YAML parser - could be enhanced with a proper YAML library
        return DataParser.parseSimpleYaml(output);
      }
      return output; // Return raw if format not recognized
    } catch (error) {
      // If parsing fails, return the raw output with metadata
      return {
        _raw: output,
        _error: `Failed to parse ${format} data: ${error instanceof Error ? error.message : String(error)}`,
        _format: format
      };
    }
  }

  /**
   * Simple YAML parser for common chezmoi data structures
   * This handles basic YAML structures but doesn't implement full YAML spec
   */
  private static parseSimpleYaml(yamlString: string): any {
    const lines = yamlString.split('\n').map(line => line.trimEnd());
    const result: any = {};
    
    let currentKey: string | null = null;
    let currentObject: any = result;
    const objectStack: any[] = [result];
    let indent = 0;

    for (const line of lines) {
      if (!line.trim() || line.trim().startsWith('#')) {
        continue; // Skip empty lines and comments
      }

      const currentIndent = line.length - line.trimStart().length;
      const content = line.trim();

      // Handle indentation changes
      if (currentIndent < indent) {
        // Dedent - pop from stack
        while (objectStack.length > 1 && currentIndent < indent) {
          objectStack.pop();
          indent -= 2; // Assuming 2-space indentation
        }
        currentObject = objectStack[objectStack.length - 1];
      }

      if (content.includes(':')) {
        const colonIndex = content.indexOf(':');
        const key = content.substring(0, colonIndex).trim();
        const value = content.substring(colonIndex + 1).trim();

        if (value === '' || value === '{}' || value === '[]') {
          // Empty value or empty object/array - prepare for nested structure
          currentObject[key] = value === '[]' ? [] : {};
          if (value !== '[]') {
            objectStack.push(currentObject[key]);
            currentObject = currentObject[key];
          }
          indent = currentIndent + 2;
        } else if (value.startsWith('"') && value.endsWith('"')) {
          // Quoted string
          currentObject[key] = value.slice(1, -1);
        } else if (value === 'true' || value === 'false') {
          // Boolean
          currentObject[key] = value === 'true';
        } else if (!isNaN(Number(value))) {
          // Number
          currentObject[key] = Number(value);
        } else {
          // Plain string
          currentObject[key] = value;
        }
      } else if (content.startsWith('- ')) {
        // Array item
        const value = content.substring(2).trim();
        if (Array.isArray(currentObject)) {
          if (value.startsWith('"') && value.endsWith('"')) {
            currentObject.push(value.slice(1, -1));
          } else if (!isNaN(Number(value))) {
            currentObject.push(Number(value));
          } else if (value === 'true' || value === 'false') {
            currentObject.push(value === 'true');
          } else {
            currentObject.push(value);
          }
        }
      }
    }

    return result;
  }

  /**
   * Extract common template data fields for easier access
   */
  static extractTemplateInfo(parsedData: any): {
    chezmoi: any;
    hostname: string | null;
    username: string | null;
    os: string | null;
    arch: string | null;
    homeDir: string | null;
    customData: any;
  } {
    const chezmoi = parsedData?.chezmoi || {};
    
    return {
      chezmoi,
      hostname: chezmoi.hostname || parsedData?.hostname || null,
      username: chezmoi.username || parsedData?.username || null,
      os: chezmoi.os || parsedData?.os || null,
      arch: chezmoi.arch || parsedData?.arch || null,
      homeDir: chezmoi.homeDir || parsedData?.homeDir || null,
      customData: { ...parsedData }
    };
  }
}