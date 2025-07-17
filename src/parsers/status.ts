import type { ParsedStatusEntry } from '../types/index.js';

export class StatusParser {
  /**
   * Parse chezmoi status output into structured format
   */
  static parseStatus(output: string): ParsedStatusEntry[] {
    const lines = output.trim().split('\n').filter(line => line.trim() !== '');
    const entries: ParsedStatusEntry[] = [];

    for (const line of lines) {
      const parsed = StatusParser.parseStatusLine(line);
      if (parsed) {
        entries.push(parsed);
      }
    }

    return entries;
  }

  /**
   * Parse a single status line
   */
  private static parseStatusLine(line: string): ParsedStatusEntry | null {
    // Status format: "XY path"
    // Where X is source status, Y is target status
    if (line.length < 3) {
      return null;
    }

    const sourceStatus = line[0];
    const targetStatus = line[1];
    const path = line.substring(3); // Skip first 2 chars and space

    // Validate status characters
    const validStatuses = [' ', 'A', 'D', 'M', 'R'];
    if (!sourceStatus || !targetStatus || !validStatuses.includes(sourceStatus) || !validStatuses.includes(targetStatus)) {
      return null;
    }

    return {
      path: path.trim(),
      source_status: sourceStatus,
      target_status: targetStatus
    };
  }

  /**
   * Get human-readable description for status characters
   */
  static getStatusDescription(status: string): string {
    switch (status) {
      case ' ':
        return 'No change';
      case 'A':
        return 'Added';
      case 'D':
        return 'Deleted';
      case 'M':
        return 'Modified';
      case 'R':
        return 'Script will be run';
      default:
        return 'Unknown';
    }
  }

  /**
   * Filter status entries by status type
   */
  static filterByStatus(entries: ParsedStatusEntry[], sourceStatus?: string, targetStatus?: string): ParsedStatusEntry[] {
    return entries.filter(entry => {
      if (sourceStatus !== undefined && entry.source_status !== sourceStatus) {
        return false;
      }
      if (targetStatus !== undefined && entry.target_status !== targetStatus) {
        return false;
      }
      return true;
    });
  }

  /**
   * Get summary statistics from status entries
   */
  static getStatusSummary(entries: ParsedStatusEntry[]): {
    total: number;
    added: number;
    modified: number;
    deleted: number;
    scripts: number;
    unchanged: number;
  } {
    const summary = {
      total: entries.length,
      added: 0,
      modified: 0,
      deleted: 0,
      scripts: 0,
      unchanged: 0
    };

    for (const entry of entries) {
      switch (entry.target_status) {
        case 'A':
          summary.added++;
          break;
        case 'M':
          summary.modified++;
          break;
        case 'D':
          summary.deleted++;
          break;
        case 'R':
          summary.scripts++;
          break;
        case ' ':
          summary.unchanged++;
          break;
      }
    }

    return summary;
  }
}