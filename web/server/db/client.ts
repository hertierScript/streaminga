import { drizzle } from 'drizzle-orm/postgres-js';
import postgres from 'postgres';
import * as schema from './schema.js';

function create(url: string) {
    // Supabase's transaction pooler does not support prepared statements.
    return drizzle(postgres(url, { prepare: false, max: 1 }), { schema });
}

let db: ReturnType<typeof create> | undefined;

export function getDb() {
    const url = process.env.DATABASE_URL;
    if (!url) throw new Error('DATABASE_URL is not set');
    return (db ??= create(url));
}
