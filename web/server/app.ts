import { sql } from 'drizzle-orm';
import { Hono } from 'hono';
import type { Health } from '../shared/health.js';
import { getDb } from './db/client.js';

export const app = new Hono().basePath('/api');

const CHECK_TIMEOUT_MS = 10_000;

async function checkDatabase() {
    let timer: NodeJS.Timeout | undefined;
    const timeout = new Promise<never>((_, reject) => {
        timer = setTimeout(
            () => reject(Object.assign(new Error('No answer'), { code: 'HEALTH_TIMEOUT' })),
            CHECK_TIMEOUT_MS,
        );
    });
    try {
        await Promise.race([getDb().execute(sql`select 1`), timeout]);
    } finally {
        clearTimeout(timer);
    }
}

// The code only: messages and error objects can contain parts of the connection string.
function errorCode(error: unknown) {
    const cause = error instanceof Error && error.cause ? error.cause : error;
    return (cause as { code?: string }).code ?? 'UNKNOWN';
}

app.get('/health', async (c) => {
    let database: Health['database'] = 'not-configured';
    if (process.env.DATABASE_URL) {
        try {
            await checkDatabase();
            database = 'up';
        } catch (error) {
            console.error('Database check failed:', errorCode(error));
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
