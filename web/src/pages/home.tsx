import { useEffect, useState } from 'react';
import { healthSchema, type Health } from '../../shared/health';

export function Home() {
    const [status, setStatus] = useState<Health['database'] | 'checking' | 'unreachable'>('checking');

    useEffect(() => {
        fetch('/api/health')
            .then((r) => r.json())
            .then((body) => setStatus(healthSchema.parse(body).database))
            .catch(() => setStatus('unreachable'));
    }, []);

    return (
        <main className="mx-auto max-w-xl p-8">
            <h1 className="text-2xl font-semibold">STREAMINGA</h1>
            <p className="text-muted-foreground mt-2">New app skeleton. Database: {status}</p>
        </main>
    );
}
