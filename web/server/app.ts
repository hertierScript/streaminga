import { sql } from 'drizzle-orm';
import { Hono } from 'hono';
import type { Health } from '../shared/health.js';
import { getDb } from './db/client.js';

export const app = new Hono().basePath('/api');

app.get('/health', async (c) => {
    let database: Health['database'] = 'not-configured';
    if (process.env.DATABASE_URL) {
        try {
            await getDb().execute(sql`select 1`);
            database = 'up';
        } catch (error) {
            console.error('Database check failed', error);
            database = 'down';
        }
    }
    const ok = database === 'up';
    return c.json<Health>({ ok, database }, ok ? 200 : 503);
});

app.notFound((c) => c.json({ message: 'Not found' }, 404));
app.onError((error, c) => {
    console.error(error);
    return c.json({ message: 'Server error' }, 500);
});
