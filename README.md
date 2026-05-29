# FlowMind

**Visual Funnel Builder & Marketing Whiteboard**

Infinite whiteboard mapping meets marketing performance metrics. Build, test, and align client marketing structures with drag-and-drop nodes, SVG connections, Kanban tasks, and Gemini AI-powered funnel generation.

## Stack

- **Frontend**: Next.js 15 (App Router), React 19, TypeScript, TailwindCSS v4
- **Backend**: Supabase (PostgreSQL, Auth, RLS)
- **AI**: Google Gemini 2.5 Flash
- **Hosting**: Vercel-ready

## Local Development

```bash
# Install dependencies
npm install

# Copy environment variables
cp .env.example .env.local
# Edit .env.local with your Supabase and Gemini credentials

# Run development server
npm run dev
```

Open [http://localhost:3000](http://localhost:3000).

## Production Build

```bash
npm run build
npm start
```

## Environment Variables

| Variable | Description |
|---|---|
| `NEXT_PUBLIC_SUPABASE_URL` | Supabase project URL |
| `NEXT_PUBLIC_SUPABASE_ANON_KEY` | Supabase anonymous key |
| `GEMINI_API_KEY` | Google Gemini API key |

## Database

Run the SQL schema in `src/components/SchemaPanel.tsx` (or copy from the Schema view inside the app) in your Supabase SQL Editor to create all required tables with Row Level Security.

## Features

- Infinite canvas with pan/zoom and draggable nodes
- 5 node types: Strategy, Funnel Step, Idea, Task, Note
- SVG curved connection lines with labels
- Pre-built funnel templates (Instagram, WhatsApp, Paid Traffic)
- AI-powered funnel generation via Gemini
- Kanban task board with priority levels
- Quick notes with pin/search
- Supabase Auth with Row Level Security
- Multi-project workspaces
