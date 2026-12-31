# STREAMINGA (new app)

React + Vite frontend, Hono API, PostgreSQL with Drizzle. The Laravel app in the parent folder stays until stage 7.

## Run locally (Node 22)

    npm install
    cp .env.example .env    # set DATABASE_URL and DIRECT_DATABASE_URL
    npm run db:migrate
    npm run dev             # http://localhost:5173

## Deploy on Vercel

Import the repo, set **Root Directory** to `web`, and add the variables from `.env.example`.
