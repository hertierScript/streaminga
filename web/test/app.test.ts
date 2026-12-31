import { describe, expect, it } from 'vitest';
import { app } from '../server/app';

describe('api', () => {
    it('reports a missing database', async () => {
        delete process.env.DATABASE_URL;
        const res = await app.request('/api/health');
        expect(res.status).toBe(503);
        expect(await res.json()).toEqual({ ok: false, database: 'not-configured' });
    });

    it('answers unknown routes with JSON 404', async () => {
        const res = await app.request('/api/nope');
        expect(res.status).toBe(404);
        expect(await res.json()).toEqual({ message: 'Not found' });
    });
});
