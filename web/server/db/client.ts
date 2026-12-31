import { drizzle } from 'drizzle-orm/postgres-js';
import postgres from 'postgres';
import * as schema from './schema.js';

function create(url: string) {
    // Supabase's transaction pooler does not support prepared statements.
    // connect_timeout is in seconds; the default of 30 is too long for a web request.
    return drizzle(postgres(url, { prepare: false, max: 1, connect_timeout: 8 }), { schema });
}

let db: ReturnType<typeof create> | undefined;

export function getDb() {
    const url = process.env.DATABASE_URL;
    if (!url) throw new Error('DATABASE_URL is not set');
    return (db ??= create(url));
}
