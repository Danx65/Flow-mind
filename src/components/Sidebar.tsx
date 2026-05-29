'use client';

import React, { useState } from 'react';
import { useFlow } from '@/context/FlowContext';
import {
  Compass,
  Layers,
  CheckSquare,
  FileText,
  Database,
  Plus,
  Trash2,
  Search,
  Sparkles,
  LogOut,
  User,
  GitBranch,
} from 'lucide-react';

interface SidebarProps {
  currentView: string;
  setView: (view: string) => void;
}

export const Sidebar: React.FC<SidebarProps> = ({ currentView, setView }) => {
  const {
    session,
    logout,
    projects,
    activeProjectId,
    setActiveProjectId,
    createProject,
    deleteProject,
  } = useFlow();

  const [searchQuery, setSearchQuery] = useState('');
  const [showNewProjModal, setShowNewProjModal] = useState(false);
  const [newProjName, setNewProjName] = useState('');
  const [newProjDesc, setNewProjDesc] = useState('');

  const filteredProjects = projects.filter(
    p =>
      p.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
      p.description.toLowerCase().includes(searchQuery.toLowerCase())
  );

  const handleCreateProject = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newProjName.trim()) return;
    createProject(newProjName, newProjDesc);
    setNewProjName('');
    setNewProjDesc('');
    setShowNewProjModal(false);
  };

  const navItems = [
    { id: 'canvas', name: 'Infinite Canvas', icon: Layers },
    { id: 'funnels', name: 'Funnel Mode', icon: GitBranch },
    { id: 'tasks', name: 'Task Kanban', icon: CheckSquare },
    { id: 'notes', name: 'Quick Notes', icon: FileText },
    { id: 'schema', name: 'Supabase Schema', icon: Database },
  ];

  return (
    <aside className="w-68 bg-zinc-950 border-r border-zinc-900 flex flex-col h-screen shrink-0 text-zinc-300 font-sans">
      <div className="p-4 border-b border-zinc-900 flex items-center justify-between">
        <div className="flex items-center gap-2">
          <div className="w-8 h-8 rounded-lg bg-indigo-600 flex items-center justify-center text-white font-bold select-none shadow-[0_0_15px_rgba(124,58,237,0.3)]">
            FM
          </div>
          <div>
            <h1 className="text-sm font-semibold tracking-wide text-zinc-100">FlowMind</h1>
            <span className="text-[10px] text-zinc-500 font-mono">v2.0.0 (Next.js)</span>
          </div>
        </div>
      </div>

      <div className="px-4 py-3 bg-zinc-900/30 border-b border-zinc-900 flex items-center justify-between">
        <div className="flex items-center gap-2 overflow-hidden">
          <div className="w-7 h-7 rounded-full bg-zinc-800 text-zinc-200 flex items-center justify-center text-xs shrink-0 font-medium">
            <User size={14} />
          </div>
          <div className="overflow-hidden">
            <p className="text-xs font-semibold truncate text-zinc-200">{session.name}</p>
            <p className="text-[9px] text-zinc-500 truncate font-mono">{session.email}</p>
          </div>
        </div>
        <button
          onClick={logout}
          title="Sign out from workspace"
          className="text-zinc-500 hover:text-zinc-200 transition-colors cursor-pointer shrink-0"
        >
          <LogOut size={14} />
        </button>
      </div>

      <div className="p-3">
        <p className="px-2 text-[10px] font-semibold text-zinc-600 uppercase tracking-widest mb-1 select-none">
          SYSTEM VIEWS
        </p>
        <nav className="space-y-1">
          {navItems.map(item => {
            const Icon = item.icon;
            const isActive = currentView === item.id;
            return (
              <button
                key={item.id}
                onClick={() => setView(item.id)}
                className={`w-full flex items-center gap-2.5 px-3 py-2 text-xs font-medium rounded-lg transition-colors cursor-pointer ${
                  isActive
                    ? 'bg-indigo-600/10 text-indigo-400 border border-indigo-500/10'
                    : 'hover:bg-zinc-900/40 text-zinc-400 hover:text-zinc-200 border border-transparent'
                }`}
              >
                <Icon size={16} className={isActive ? 'text-indigo-400' : 'text-zinc-500'} />
                {item.name}
              </button>
            );
          })}
        </nav>
      </div>

      <div className="flex-1 overflow-y-auto px-3 border-t border-zinc-900 pt-3">
        <div className="flex items-center justify-between px-2 mb-2 select-none">
          <p className="text-[10px] font-semibold text-zinc-600 uppercase tracking-widest">
            PROJECTS ({projects.length})
          </p>
          <button
            onClick={() => setShowNewProjModal(true)}
            className="text-zinc-500 hover:text-indigo-400 transition-colors cursor-pointer p-0.5 rounded hover:bg-zinc-950"
            title="Create premium project workspace"
          >
            <Plus size={14} />
          </button>
        </div>

        <div className="relative px-2 mb-3">
          <Search size={12} className="absolute left-4 top-1/2 -translate-y-1/2 text-zinc-600" />
          <input
            type="text"
            placeholder="Search campaigns..."
            value={searchQuery}
            onChange={e => setSearchQuery(e.target.value)}
            className="w-full bg-zinc-900 text-[11px] text-zinc-300 py-1 pl-7 pr-2 rounded border border-zinc-800 focus:outline-none focus:border-indigo-500/40"
          />
        </div>

        <div className="space-y-1">
          {filteredProjects.map(project => {
            const isActiveProj = activeProjectId === project.id;
            return (
              <div
                key={project.id}
                className={`group flex items-center justify-between px-3 py-1.5 rounded-md text-xs transition-colors border ${
                  isActiveProj
                    ? 'bg-zinc-900 border-zinc-800 text-zinc-100 font-medium shadow-sm'
                    : 'hover:bg-zinc-900/40 border-transparent text-zinc-400'
                }`}
              >
                <button
                  type="button"
                  onClick={() => {
                    setActiveProjectId(project.id);
                    setView('canvas');
                  }}
                  className="flex-1 text-left truncate cursor-pointer pr-2 py-0.5"
                  title={project.description}
                >
                  <p className="truncate">{project.name}</p>
                </button>
                <button
                  onClick={() => {
                    if (confirm(`Do you wish to delete workspace "${project.name}" permanently along with all its canvas data?`)) {
                      deleteProject(project.id);
                    }
                  }}
                  className="opacity-0 group-hover:opacity-100 text-zinc-600 hover:text-rose-400 transition-opacity p-0.5 rounded cursor-pointer"
                  title="Remove project"
                >
                  <Trash2 size={12} />
                </button>
              </div>
            );
          })}
          {filteredProjects.length === 0 && (
            <p className="text-[11px] text-zinc-600 px-3 py-2 italic text-center">
              No matching projects
            </p>
          )}
        </div>
      </div>

      <div className="p-3 border-t border-zinc-900 bg-zinc-950 flex flex-col gap-1 text-[10px] text-zinc-500 font-mono">
        <div className="flex items-center gap-1.5 text-indigo-400/80">
          <Sparkles size={11} />
          <span>FlowMind Startup Engine</span>
        </div>
        <p className="text-[9px] text-zinc-600">Infinite drag whiteboard, templates, and full JSON modeling.</p>
      </div>

      {showNewProjModal && (
        <div className="fixed inset-0 bg-black/80 backdrop-blur-sm z-50 flex items-center justify-center p-4">
          <div className="w-full max-w-sm bg-zinc-950 border border-zinc-800 rounded-xl p-5 shadow-[0_0_40px_rgba(0,0,0,0.5)]">
            <h3 className="text-sm font-semibold text-zinc-100 mb-1">Create SaaS Project</h3>
            <p className="text-xs text-zinc-500 mb-4">Set up a distinct campaign workspace workspace to model growth funnels.</p>
            <form onSubmit={handleCreateProject} className="space-y-3">
              <div>
                <label className="block text-[10px] font-bold text-zinc-500 uppercase tracking-widest mb-1">Project Name</label>
                <input
                  type="text"
                  required
                  placeholder="e.g., Black Friday Warmup Funnel"
                  value={newProjName}
                  onChange={e => setNewProjName(e.target.value)}
                  className="w-full bg-zinc-900 text-zinc-200 text-xs py-2 px-3 rounded border border-zinc-800 focus:outline-none focus:border-indigo-500"
                />
              </div>
              <div>
                <label className="block text-[10px] font-bold text-zinc-500 uppercase tracking-widest mb-1">Description (Optional)</label>
                <textarea
                  placeholder="Goals, targets, scale KPIs..."
                  value={newProjDesc}
                  onChange={e => setNewProjDesc(e.target.value)}
                  className="w-full bg-zinc-900 text-zinc-200 text-xs py-2 px-3 rounded border border-zinc-800 focus:outline-none focus:border-indigo-500 h-16 resize-none"
                />
              </div>
              <div className="flex items-center justify-end gap-2 pt-2">
                <button
                  type="button"
                  onClick={() => setShowNewProjModal(false)}
                  className="px-3 py-1.5 rounded bg-zinc-900 hover:bg-zinc-800 text-zinc-400 hover:text-zinc-200 text-xs cursor-pointer transition-colors"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-3 py-1.5 rounded bg-indigo-600 hover:bg-indigo-500 text-white font-medium text-xs cursor-pointer transition-colors"
                >
                  Create Workspace
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </aside>
  );
};
