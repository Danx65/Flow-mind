'use client';

import React, { useState } from 'react';
import { Database, Copy, Check, Terminal, ExternalLink, HelpCircle } from 'lucide-react';

export const SchemaPanel: React.FC = () => {
  const [copied, setCopied] = useState(false);

  const sqlContent = `-- FLOWMIND SAAS - PRODUCTION DATABASE SCHEMA (POSTGRESQL / SUPABASE)
-- Copy and paste this directly into your Supabase SQL Editor to bootstrap the database.

-- 1. Create Projects Table
CREATE TABLE IF NOT EXISTS public.projects (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    user_id UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
    name VARCHAR(255) NOT NULL,
    description TEXT,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
);

ALTER TABLE public.projects ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Users can create their own projects"
    ON public.projects FOR INSERT
    WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Users can view their own projects"
    ON public.projects FOR SELECT
    USING (auth.uid() = user_id);

CREATE POLICY "Users can update their own projects"
    ON public.projects FOR UPDATE
    USING (auth.uid() = user_id);

CREATE POLICY "Users can delete their own projects"
    ON public.projects FOR DELETE
    USING (auth.uid() = user_id);

-- 2. Create Whiteboard Nodes Table
CREATE TABLE IF NOT EXISTS public.nodes (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    project_id UUID NOT NULL REFERENCES public.projects(id) ON DELETE CASCADE,
    type VARCHAR(50) NOT NULL,
    label VARCHAR(255) NOT NULL,
    description TEXT,
    position_x DOUBLE PRECISION NOT NULL DEFAULT 100,
    position_y DOUBLE PRECISION NOT NULL DEFAULT 100,
    color VARCHAR(50) NOT NULL DEFAULT 'violet',
    width INTEGER,
    height INTEGER,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
);

ALTER TABLE public.nodes ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Users can manage nodes of their own projects"
    ON public.nodes FOR ALL
    USING (
        EXISTS (
            SELECT 1 FROM public.projects
            WHERE public.projects.id = public.nodes.project_id
            AND public.projects.user_id = auth.uid()
        )
    );

-- 3. Create Connections Table
CREATE TABLE IF NOT EXISTS public.connections (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    project_id UUID NOT NULL REFERENCES public.projects(id) ON DELETE CASCADE,
    from_node_id UUID NOT NULL REFERENCES public.nodes(id) ON DELETE CASCADE,
    to_node_id UUID NOT NULL REFERENCES public.nodes(id) ON DELETE CASCADE,
    label VARCHAR(255),
    created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
);

ALTER TABLE public.connections ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Users can manage connections of their own projects"
    ON public.connections FOR ALL
    USING (
        EXISTS (
            SELECT 1 FROM public.projects
            WHERE public.projects.id = public.connections.project_id
            AND public.projects.user_id = auth.uid()
        )
    );

-- 4. Create Kanban Tasks Table
CREATE TABLE IF NOT EXISTS public.tasks (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    project_id UUID NOT NULL REFERENCES public.projects(id) ON DELETE CASCADE,
    node_id UUID REFERENCES public.nodes(id) ON DELETE SET NULL,
    title VARCHAR(255) NOT NULL,
    description TEXT,
    status VARCHAR(50) NOT NULL DEFAULT 'todo',
    priority VARCHAR(50) NOT NULL DEFAULT 'medium',
    created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
);

ALTER TABLE public.tasks ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Users can manage tasks of their own projects"
    ON public.tasks FOR ALL
    USING (
        EXISTS (
            SELECT 1 FROM public.projects
            WHERE public.projects.id = public.tasks.project_id
            AND public.projects.user_id = auth.uid()
        )
    );

-- 5. Create Notes Table
CREATE TABLE IF NOT EXISTS public.notes (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    project_id UUID NOT NULL REFERENCES public.projects(id) ON DELETE CASCADE,
    node_id UUID REFERENCES public.nodes(id) ON DELETE SET NULL,
    title VARCHAR(255) NOT NULL,
    content TEXT NOT NULL,
    is_pinned BOOLEAN NOT NULL DEFAULT FALSE,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
);

ALTER TABLE public.notes ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Users can manage notes of their own projects"
    ON public.notes FOR ALL
    USING (
        EXISTS (
            SELECT 1 FROM public.projects
            WHERE public.projects.id = public.notes.project_id
            AND public.projects.user_id = auth.uid()
        )
    );

-- 6. Indexes for Performance Optimization
CREATE INDEX IF NOT EXISTS idx_projects_user_id ON public.projects(user_id);
CREATE INDEX IF NOT EXISTS idx_nodes_project_id ON public.nodes(project_id);
CREATE INDEX IF NOT EXISTS idx_connections_project_id ON public.connections(project_id);
CREATE INDEX IF NOT EXISTS idx_tasks_project_id ON public.tasks(project_id);
CREATE INDEX IF NOT EXISTS idx_notes_project_id ON public.notes(project_id);
`;

  const handleCopy = () => {
    navigator.clipboard.writeText(sqlContent);
    setCopied(true);
    setTimeout(() => setCopied(false), 3000);
  };

  return (
    <div className="flex-1 flex flex-col h-screen bg-zinc-950 text-zinc-300 font-sans overflow-hidden">
      <header className="px-5 py-4 bg-zinc-900/40 border-b border-zinc-900 shrink-0 select-none flex items-center justify-between">
        <div>
          <h2 className="text-zinc-100 font-semibold text-sm">Supabase Database Integration</h2>
          <p className="text-xs text-zinc-500">FlowMind is completely Vercel-ready. Copy this pre-architected DB migration to enable persistent syncing.</p>
        </div>
      </header>

      <div className="flex-1 overflow-y-auto p-6 space-y-6">
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4 select-none">
          <div className="bg-zinc-900/40 border border-zinc-900 p-4 rounded-xl flex items-start gap-3">
            <div className="p-2 rounded bg-indigo-600/10 text-indigo-400">
              <Database size={16} />
            </div>
            <div>
              <h4 className="text-zinc-200 text-xs font-semibold leading-relaxed">Relational Postgres Map</h4>
              <p className="text-[10px] text-zinc-500 leading-normal mt-1">
                Structured foreign key Cascades automatically purge nodes, paths, tasks & notes and project deletions.
              </p>
            </div>
          </div>

          <div className="bg-zinc-900/40 border border-zinc-900 p-4 rounded-xl flex items-start gap-3">
            <div className="p-2 rounded bg-violet-600/10 text-violet-400">
              <Terminal size={16} />
            </div>
            <div>
              <h4 className="text-zinc-200 text-xs font-semibold leading-relaxed">Row Level Security (RLS)</h4>
              <p className="text-[10px] text-zinc-500 leading-normal mt-1">
                Secured via <code className="text-violet-400 text-[9px] font-mono">auth.uid()</code>, preventing any user from modifying cross-campaign board boundaries.
              </p>
            </div>
          </div>

          <div className="bg-zinc-900/40 border border-zinc-900 p-4 rounded-xl flex items-start gap-3">
            <div className="p-2 rounded bg-emerald-600/10 text-emerald-400">
              <Check size={16} />
            </div>
            <div>
              <h4 className="text-zinc-200 text-xs font-semibold leading-relaxed">Performance Optimization</h4>
              <p className="text-[10px] text-zinc-500 leading-normal mt-1">
                Foreign composite search tables are equipped with prebuilt indexes to handle rapid sub-millisecond querying.
              </p>
            </div>
          </div>
        </div>

        <div className="p-5 bg-zinc-900/45 border border-zinc-900 rounded-xl relative overflow-hidden">
          <h3 className="text-zinc-100 font-semibold text-xs mb-3 flex items-center gap-1.5 leading-snug">
            <HelpCircle size={14} className="text-zinc-400" />
            <span>How to Deploy FlowMind Production Database</span>
          </h3>

          <ol className="text-xs text-zinc-400 space-y-2.5 list-decimal pl-4 leading-normal font-sans">
            <li>
              Log into your <a href="https://supabase.com" target="_blank" rel="noopener noreferrer" className="text-indigo-400 hover:underline inline-flex items-center gap-0.5 font-medium">Supabase Console <ExternalLink size={10} /></a> database panel and launch a fresh project instance.
            </li>
            <li>
              Navigate to the <span className="text-zinc-200 font-semibold font-mono bg-zinc-900 px-1.5 py-0.5 rounded">SQL Editor</span> tab inside your Supabase project sidebar.
            </li>
            <li>
              Click <span className="font-semibold text-zinc-200">New Query</span>, paste the complete PostgreSQL SQL migration schema shown below, and click <span className="text-indigo-400 font-bold">Run</span>.
            </li>
            <li>
              Enable Supabase Auth, add your project API credentials to your production <code className="text-[10px] text-violet-400 font-mono">.env</code> configurations, and deploy! All API paths will map accurately.
            </li>
          </ol>
        </div>

        <div className="border border-zinc-900 rounded-xl bg-zinc-950 overflow-hidden shadow-md flex flex-col max-h-[500px]">
          <div className="px-4 py-3 bg-zinc-900/50 border-b border-zinc-900 flex items-center justify-between shrink-0">
            <div className="flex items-center gap-2">
              <span className="w-2.5 h-2.5 rounded-full bg-red-500/80" />
              <span className="w-2.5 h-2.5 rounded-full bg-yellow-500/80" />
              <span className="w-2.5 h-2.5 rounded-full bg-green-500/80" />
              <span className="text-zinc-400 text-xs font-mono font-medium ml-2">fm_supabase_auth_migration.sql</span>
            </div>

            <button
              onClick={handleCopy}
              className={`px-3 py-1.5 rounded bg-zinc-900 hover:bg-zinc-800 text-xs transition-all duration-200 flex items-center gap-1.5 cursor-pointer font-medium ${
                copied ? 'text-emerald-400 bg-emerald-950/20 hover:bg-emerald-900/10' : 'text-zinc-300'
              }`}
            >
              {copied ? (
                <>
                  <Check size={13} className="text-emerald-500" />
                  <span>Copied Schema!</span>
                </>
              ) : (
                <>
                  <Copy size={13} />
                  <span>Copy SQL Code</span>
                </>
              )}
            </button>
          </div>

          <div className="flex-1 overflow-auto p-4 bg-zinc-900/25">
            <pre className="text-[11px] text-zinc-400 font-mono leading-relaxed whitespace-pre font-medium">
              {sqlContent}
            </pre>
          </div>
        </div>
      </div>
    </div>
  );
};
