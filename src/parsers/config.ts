import type { ParsedConfig } from '../types/index.js';

export class ConfigParser {
  /**
   * Parse chezmoi config output into structured format
   */
  static parseConfig(output: string, format: 'json' | 'yaml' | 'toml' = 'json'): ParsedConfig | null {
    try {
      switch (format) {
        case 'json':
          return ConfigParser.parseJsonConfig(output);
        case 'yaml':
          return ConfigParser.parseYamlConfig(output);
        case 'toml':
          return ConfigParser.parseTomlConfig(output);
        default:
          return ConfigParser.parseJsonConfig(output);
      }
    } catch (error) {
      return null;
    }
  }

  /**
   * Parse JSON config format
   */
  private static parseJsonConfig(output: string): ParsedConfig {
    return JSON.parse(output);
  }

  /**
   * Parse YAML config format (basic implementation)
   */
  private static parseYamlConfig(output: string): ParsedConfig {
    const config: ParsedConfig = {};
    const lines = output.trim().split('\n');

    for (const line of lines) {
      const trimmed = line.trim();
      if (trimmed === '' || trimmed.startsWith('#')) {
        continue;
      }

      const colonIndex = trimmed.indexOf(':');
      if (colonIndex === -1) {
        continue;
      }

      const key = trimmed.substring(0, colonIndex).trim();
      const value = trimmed.substring(colonIndex + 1).trim();

      // Remove quotes and parse basic types
      let parsedValue: any = value;
      if (value.startsWith('"') && value.endsWith('"')) {
        parsedValue = value.slice(1, -1);
      } else if (value.startsWith("'") && value.endsWith("'")) {
        parsedValue = value.slice(1, -1);
      } else if (value === 'true') {
        parsedValue = true;
      } else if (value === 'false') {
        parsedValue = false;
      } else if (!isNaN(Number(value))) {
        parsedValue = Number(value);
      }

      config[key] = parsedValue;
    }

    return config;
  }

  /**
   * Parse TOML config format (basic implementation)
   */
  private static parseTomlConfig(output: string): ParsedConfig {
    const config: ParsedConfig = {};
    const lines = output.trim().split('\n');

    for (const line of lines) {
      const trimmed = line.trim();
      if (trimmed === '' || trimmed.startsWith('#')) {
        continue;
      }

      // Skip section headers for now
      if (trimmed.startsWith('[') && trimmed.endsWith(']')) {
        continue;
      }

      const equalIndex = trimmed.indexOf('=');
      if (equalIndex === -1) {
        continue;
      }

      const key = trimmed.substring(0, equalIndex).trim();
      const value = trimmed.substring(equalIndex + 1).trim();

      // Remove quotes and parse basic types
      let parsedValue: any = value;
      if (value.startsWith('"') && value.endsWith('"')) {
        parsedValue = value.slice(1, -1);
      } else if (value.startsWith("'") && value.endsWith("'")) {
        parsedValue = value.slice(1, -1);
      } else if (value === 'true') {
        parsedValue = true;
      } else if (value === 'false') {
        parsedValue = false;
      } else if (!isNaN(Number(value))) {
        parsedValue = Number(value);
      }

      config[key] = parsedValue;
    }

    return config;
  }

  /**
   * Validate config structure
   */
  static validateConfig(config: ParsedConfig): { valid: boolean; error?: string } {
    if (!config || typeof config !== 'object') {
      return { valid: false, error: 'Config must be an object' };
    }

    // Check for required fields (none are strictly required, but validate types if present)
    const stringFields = ['sourceDir', 'destDir', 'encryption'];
    for (const field of stringFields) {
      if (config[field] !== undefined && typeof config[field] !== 'string') {
        return { valid: false, error: `${field} must be a string` };
      }
    }

    return { valid: true };
  }

  /**
   * Get default config values
   */
  static getDefaultConfig(): ParsedConfig {
    return {
      sourceDir: '~/.local/share/chezmoi',
      destDir: '~',
      encryption: 'none'
    };
  }

  /**
   * Merge config with defaults
   */
  static mergeWithDefaults(config: ParsedConfig): ParsedConfig {
    const defaults = ConfigParser.getDefaultConfig();
    return { ...defaults, ...config };
  }
}