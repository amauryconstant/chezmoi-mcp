#!/usr/bin/env node

import { ChezmoiMcpServer } from './server.js';

async function main() {
  const server = new ChezmoiMcpServer();
  
  // Handle graceful shutdown - register before starting server
  process.on('SIGINT', async () => {
    console.error('Received SIGINT, shutting down gracefully...');
    await server.shutdown();
    process.exit(0);
  });

  process.on('SIGTERM', async () => {
    console.error('Received SIGTERM, shutting down gracefully...');
    await server.shutdown();
    process.exit(0);
  });
  
  try {
    await server.initialize();
    await server.run();
  } catch (error) {
    console.error('Failed to start chezmoi-mcp server:', error);
    process.exit(1);
  }
}

main().catch(error => {
  console.error('Unhandled error:', error);
  process.exit(1);
});