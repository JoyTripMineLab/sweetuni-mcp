#!/usr/bin/env node
import { start } from '../src/server.mjs';

start().catch((err) => {
  console.error('sweetuni-mcp fatal:', err && err.stack || err);
  process.exit(1);
});
