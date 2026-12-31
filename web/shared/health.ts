import { z } from 'zod';

export const healthSchema = z.object({
    ok: z.boolean(),
    database: z.enum(['up', 'down', 'not-configured']),
});

export type Health = z.infer<typeof healthSchema>;
