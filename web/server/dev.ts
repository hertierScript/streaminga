import { serve } from '@hono/node-server';
import { existsSync } from 'node:fs';
import { app } from './app.js';

if (existsSync('.env')) process.loadEnvFile('.env');

serve({ fetch: app.fetch, port: 3000 }, ({ port }) =>
    console.log(`API on http://localhost:${port}/api`),
);
