import type { ParsedListEntry } from '../types/index.js';

export class ListParser {
  /**
   * Parse chezmoi list output into structured format
   */
  static parseList(output: string): ParsedListEntry[] {
    const lines = output.trim().split('\n').filter(line => line.trim() !== '');
    const entries: ParsedListEntry[] = [];

    for (const line of lines) {
      const parsed = ListParser.parseListLine(line);
      if (parsed) {
        entries.push(parsed);
      }
    }

    return entries;
  }

  /**
   * Parse a single list line
   */
  private static parseListLine(line: string): ParsedListEntry | null {
    const trimmed = line.trim();
    if (!trimmed) {
      return null;
    }

    // Determine entry type based on path characteristics
    const isDirectory = trimmed.endsWith('/');
    const type = isDirectory ? 'directory' : 'file';
    
    // Clean up path (remove trailing slash for directories)
    const path = isDirectory ? trimmed.slice(0, -1) : trimmed;

    return {
      path,
      type,
      managed: true // All entries in chezmoi list are managed
    };
  }

  /**
   * Filter list entries by type
   */
  static filterByType(entries: ParsedListEntry[], type: 'file' | 'directory'): ParsedListEntry[] {
    return entries.filter(entry => entry.type === type);
  }

  /**
   * Get files only
   */
  static getFiles(entries: ParsedListEntry[]): ParsedListEntry[] {
    return ListParser.filterByType(entries, 'file');
  }

  /**
   * Get directories only
   */
  static getDirectories(entries: ParsedListEntry[]): ParsedListEntry[] {
    return ListParser.filterByType(entries, 'directory');
  }

  /**
   * Filter entries by path pattern
   */
  static filterByPath(entries: ParsedListEntry[], pattern: string | RegExp): ParsedListEntry[] {
    const regex = typeof pattern === 'string' ? new RegExp(pattern) : pattern;
    return entries.filter(entry => regex.test(entry.path));
  }

  /**
   * Get entry statistics
   */
  static getStatistics(entries: ParsedListEntry[]): {
    total: number;
    files: number;
    directories: number;
    managed: number;
  } {
    const stats = {
      total: entries.length,
      files: 0,
      directories: 0,
      managed: 0
    };

    for (const entry of entries) {
      if (entry.type === 'file') {
        stats.files++;
      } else if (entry.type === 'directory') {
        stats.directories++;
      }
      
      if (entry.managed) {
        stats.managed++;
      }
    }

    return stats;
  }

  /**
   * Sort entries by path
   */
  static sortByPath(entries: ParsedListEntry[]): ParsedListEntry[] {
    return [...entries].sort((a, b) => a.path.localeCompare(b.path));
  }

  /**
   * Group entries by directory
   */
  static groupByDirectory(entries: ParsedListEntry[]): Record<string, ParsedListEntry[]> {
    const groups: Record<string, ParsedListEntry[]> = {};

    for (const entry of entries) {
      const dir = entry.path.includes('/') ? entry.path.substring(0, entry.path.lastIndexOf('/')) : '.';
      
      if (!groups[dir]) {
        groups[dir] = [];
      }
      groups[dir].push(entry);
    }

    return groups;
  }
}