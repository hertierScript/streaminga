import { defineConfig } from 'drizzle-kit';
import { existsSync } from 'node:fs';

if (existsSync('.env')) process.loadEnvFile('.env');

export default defineConfig({
    dialect: 'postgresql',
    schema: './server/db/schema.ts',
    out: './server/db/migrations',
    dbCredentials: {
        url: process.env.DIRECT_DATABASE_URL || process.env.DATABASE_URL || '',
    },
});
