import tailwindcss from '@tailwindcss/vite';
import react from '@vitejs/plugin-react';
import laravel from 'laravel-vite-plugin';
import { defineConfig } from 'vite';

export default defineConfig({
    plugins: [
        laravel({
            input: ['resources/css/app.css', 'resources/js/app.tsx'],
            ssr: 'resources/js/ssr.tsx',
            refresh: true,
        }),
        react(),
        tailwindcss(),
        // wayfinder({
        //     formVariants: true,
        // }),
    ],

    server: {
        host: '0.0.0.0',
        port: 5173,
        strictPort: true,

        cors: {
            origin: [
                'http://192.168.1.64:8000',
                'http://127.0.0.1:8000',
                'http://localhost:8000',
            ],
        },

        hmr: {
            host: '192.168.1.64',
        },
    },

    esbuild: {
        jsx: 'automatic',
    },

    build: {
        rollupOptions: {
            output: {
                manualChunks: {
                    vendor: ['react', 'react-dom'],
                    ui: [
                        '@radix-ui/react-dialog',
                        '@radix-ui/react-dropdown-menu',
                        '@radix-ui/react-select',
                    ],
                    inertia: ['@inertiajs/react'],
                },
            },
        },
        chunkSizeWarningLimit: 1000,
    },
});
