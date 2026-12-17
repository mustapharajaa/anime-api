import { serve } from '@hono/node-server';
import app from './src/app';
import config from './src/config/config';
import * as dotenv from 'dotenv';
import path from 'path';

// Load environment variables from local .env / .env.local (with parent fallback if embedded)
dotenv.config();
dotenv.config({ path: path.resolve(process.cwd(), '.env.local') });
dotenv.config({ path: path.resolve(process.cwd(), '../.env.local') });

const PORT = config.port;

// Dynamically check if we are running on Bun or Node.js
if (typeof Bun !== 'undefined') {
  // We are running on Bun
  Bun.serve({
    port: PORT,
    hostname: '0.0.0.0',
    fetch: app.fetch,
  });
} else {
  // We are running on Node.js
  serve({
    fetch: app.fetch,
    port: PORT,
  });
}

console.log(`Server running at http://0.0.0.0:${PORT}`);
