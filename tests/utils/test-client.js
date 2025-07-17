#!/usr/bin/env node

import { spawn } from 'child_process';
import { setTimeout } from 'timers/promises';

/**
 * Test client for MCP server testing
 */
export class MCPTestClient {
  constructor() {
    this.requestId = 1;
    this.responses = new Map();
    this.server = null;
    this.isConnected = false;
  }

  /**
   * Start the MCP server
   */
  async startServer() {
    console.log('Starting MCP server...');
    
    this.server = spawn('bun', ['dist/index.js'], {
      stdio: ['pipe', 'pipe', 'inherit'],
      cwd: process.cwd()
    });

    this.server.stdout.on('data', (data) => {
      const lines = data.toString().split('\n').filter(line => line.trim());
      for (const line of lines) {
        try {
          const response = JSON.parse(line);
          if (response.id) {
            this.responses.set(response.id, response);
          }
        } catch (e) {
          // Ignore non-JSON output
        }
      }
    });

    this.server.on('error', (error) => {
      console.error('Server error:', error);
    });

    this.server.on('close', (code) => {
      console.log(`Server closed with code ${code}`);
      this.isConnected = false;
    });

    // Wait for server to start
    await setTimeout(2000);
    this.isConnected = true;
    console.log('Server started');
  }

  /**
   * Send a JSON-RPC request to the server
   */
  async sendRequest(method, params = {}, timeout = 5000) {
    if (!this.isConnected) {
      throw new Error('Server not connected');
    }

    const request = {
      jsonrpc: '2.0',
      id: this.requestId++,
      method,
      params
    };

    this.server.stdin.write(JSON.stringify(request) + '\n');

    // Wait for response
    const maxAttempts = timeout / 100;
    let attempts = 0;
    
    while (attempts < maxAttempts) {
      if (this.responses.has(request.id)) {
        const response = this.responses.get(request.id);
        this.responses.delete(request.id);
        return response;
      }
      await setTimeout(100);
      attempts++;
    }

    throw new Error(`No response received for request ${request.id} after ${timeout}ms`);
  }

  /**
   * Initialize the MCP session
   */
  async initialize() {
    const response = await this.sendRequest('initialize', {
      protocolVersion: '2024-11-05',
      capabilities: {
        tools: {}
      },
      clientInfo: {
        name: 'test-client',
        version: '1.0.0'
      }
    });

    if (response.error) {
      throw new Error(`Initialize failed: ${response.error.message}`);
    }

    return response;
  }

  /**
   * List all available tools
   */
  async listTools() {
    const response = await this.sendRequest('tools/list');
    
    if (response.error) {
      throw new Error(`List tools failed: ${response.error.message}`);
    }

    return response.result?.tools || [];
  }

  /**
   * Call a specific tool
   */
  async callTool(name, args = {}) {
    const response = await this.sendRequest('tools/call', {
      name,
      arguments: args
    });

    return response;
  }

  /**
   * Get the parsed content from a tool response
   */
  parseToolResponse(response) {
    if (response.error) {
      return { error: response.error, success: false };
    }

    try {
      const content = response.result?.content?.[0]?.text;
      if (content) {
        const parsed = JSON.parse(content);
        return { data: parsed, success: true };
      }
    } catch (e) {
      return { error: 'Failed to parse response', success: false };
    }

    return { error: 'No content in response', success: false };
  }

  /**
   * Gracefully shutdown the server
   */
  async shutdown() {
    if (this.server && this.isConnected) {
      this.server.kill('SIGTERM');
      await setTimeout(1000);
      if (!this.server.killed) {
        this.server.kill('SIGKILL');
      }
    }
    this.isConnected = false;
  }
}

export default MCPTestClient;