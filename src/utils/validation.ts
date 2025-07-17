import { existsSync, statSync } from 'fs';
import { resolve, isAbsolute } from 'path';

export class ParameterValidator {
  /**
   * Validate a file path parameter
   */
  static validateFilePath(path: string, options: {
    mustExist?: boolean;
    mustBeFile?: boolean;
    mustBeDirectory?: boolean;
    allowEmpty?: boolean;
  } = {}): { valid: boolean; error?: string } {
    const { mustExist = false, mustBeFile = false, mustBeDirectory = false, allowEmpty = false } = options;

    if (!path) {
      if (allowEmpty) {
        return { valid: true };
      }
      return { valid: false, error: 'Path cannot be empty' };
    }

    if (typeof path !== 'string') {
      return { valid: false, error: 'Path must be a string' };
    }

    // Resolve relative paths
    const resolvedPath = isAbsolute(path) ? path : resolve(process.cwd(), path);

    if (mustExist && !existsSync(resolvedPath)) {
      return { valid: false, error: `Path does not exist: ${path}` };
    }

    if (existsSync(resolvedPath)) {
      const stats = statSync(resolvedPath);
      
      if (mustBeFile && !stats.isFile()) {
        return { valid: false, error: `Path is not a file: ${path}` };
      }
      
      if (mustBeDirectory && !stats.isDirectory()) {
        return { valid: false, error: `Path is not a directory: ${path}` };
      }
    }

    return { valid: true };
  }

  /**
   * Validate an array of file paths
   */
  static validateFilePathArray(paths: string[], options?: {
    mustExist?: boolean;
    mustBeFile?: boolean;
    mustBeDirectory?: boolean;
    allowEmpty?: boolean;
  }): { valid: boolean; error?: string } {
    if (!Array.isArray(paths)) {
      return { valid: false, error: 'Must be an array of paths' };
    }

    if (paths.length === 0) {
      return { valid: false, error: 'At least one path is required' };
    }

    for (const path of paths) {
      const result = ParameterValidator.validateFilePath(path, options);
      if (!result.valid) {
        return result;
      }
    }

    return { valid: true };
  }

  /**
   * Validate a boolean parameter
   */
  static validateBoolean(value: any, allowUndefined = true): { valid: boolean; error?: string } {
    if (value === undefined && allowUndefined) {
      return { valid: true };
    }

    if (typeof value !== 'boolean') {
      return { valid: false, error: 'Must be a boolean value' };
    }

    return { valid: true };
  }

  /**
   * Validate a string parameter
   */
  static validateString(value: any, options: {
    allowEmpty?: boolean;
    allowUndefined?: boolean;
    enum?: string[];
    minLength?: number;
    maxLength?: number;
  } = {}): { valid: boolean; error?: string } {
    const { allowEmpty = true, allowUndefined = true, enum: enumValues, minLength, maxLength } = options;

    if (value === undefined && allowUndefined) {
      return { valid: true };
    }

    if (typeof value !== 'string') {
      return { valid: false, error: 'Must be a string' };
    }

    if (!allowEmpty && value === '') {
      return { valid: false, error: 'Cannot be empty' };
    }

    if (minLength !== undefined && value.length < minLength) {
      return { valid: false, error: `Must be at least ${minLength} characters long` };
    }

    if (maxLength !== undefined && value.length > maxLength) {
      return { valid: false, error: `Must be no more than ${maxLength} characters long` };
    }

    if (enumValues && !enumValues.includes(value)) {
      return { valid: false, error: `Must be one of: ${enumValues.join(', ')}` };
    }

    return { valid: true };
  }

  /**
   * Validate a string array parameter
   */
  static validateStringArray(value: any, options: {
    allowEmpty?: boolean;
    allowUndefined?: boolean;
    enum?: string[];
  } = {}): { valid: boolean; error?: string } {
    const { allowEmpty = true, allowUndefined = true, enum: enumValues } = options;

    if (value === undefined && allowUndefined) {
      return { valid: true };
    }

    if (!Array.isArray(value)) {
      return { valid: false, error: 'Must be an array' };
    }

    if (!allowEmpty && value.length === 0) {
      return { valid: false, error: 'Array cannot be empty' };
    }

    for (const item of value) {
      if (typeof item !== 'string') {
        return { valid: false, error: 'All array items must be strings' };
      }

      if (enumValues && !enumValues.includes(item)) {
        return { valid: false, error: `Array item '${item}' must be one of: ${enumValues.join(', ')}` };
      }
    }

    return { valid: true };
  }

  /**
   * Validate a number parameter
   */
  static validateNumber(value: any, options: {
    allowUndefined?: boolean;
    min?: number;
    max?: number;
    integer?: boolean;
  } = {}): { valid: boolean; error?: string } {
    const { allowUndefined = true, min, max, integer = false } = options;

    if (value === undefined && allowUndefined) {
      return { valid: true };
    }

    if (typeof value !== 'number' || isNaN(value)) {
      return { valid: false, error: 'Must be a number' };
    }

    if (integer && !Number.isInteger(value)) {
      return { valid: false, error: 'Must be an integer' };
    }

    if (min !== undefined && value < min) {
      return { valid: false, error: `Must be at least ${min}` };
    }

    if (max !== undefined && value > max) {
      return { valid: false, error: `Must be at most ${max}` };
    }

    return { valid: true };
  }

  /**
   * Validate an object parameter
   */
  static validateObject(value: any, options: {
    allowUndefined?: boolean;
    allowEmpty?: boolean;
  } = {}): { valid: boolean; error?: string } {
    const { allowUndefined = true, allowEmpty = true } = options;

    if (value === undefined && allowUndefined) {
      return { valid: true };
    }

    if (typeof value !== 'object' || value === null || Array.isArray(value)) {
      return { valid: false, error: 'Must be an object' };
    }

    if (!allowEmpty && Object.keys(value).length === 0) {
      return { valid: false, error: 'Object cannot be empty' };
    }

    return { valid: true };
  }

  /**
   * Validate chezmoi entry types
   */
  static validateEntryTypes(types: string[]): { valid: boolean; error?: string } {
    const validTypes = [
      'dirs', 'files', 'remove', 'scripts', 'symlinks', 'templates'
    ];

    if (!Array.isArray(types)) {
      return { valid: false, error: 'Entry types must be an array' };
    }

    for (const type of types) {
      if (!validTypes.includes(type)) {
        return { valid: false, error: `Invalid entry type '${type}'. Valid types: ${validTypes.join(', ')}` };
      }
    }

    return { valid: true };
  }
}