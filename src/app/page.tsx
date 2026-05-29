'use client';

import React, { useState } from 'react';
import { FlowProvider, useFlow } from '@/context/FlowContext';
import { Sidebar } from '@/components/Sidebar';
import { CanvasBoard } from '@/components/CanvasBoard';
import { KanbanBoard } from '@/components/KanbanBoard';
import { NotesBoard } from '@/components/NotesBoard';
import { SchemaPanel } from '@/components/SchemaPanel';
import { FunnelMode } from '@/components/FunnelMode';
import { AuthCover } from '@/components/AuthCover';

function DashboardContent() {
  const { session } = useFlow();
  const [currentView, setView] = useState('canvas');

  if (!session.isLoggedIn) {
    return <AuthCover />;
  }

  return (
    <div className="flex h-screen w-screen overflow-hidden bg-zinc-950 font-sans text-zinc-300">
      <Sidebar currentView={currentView} setView={setView} />
      <main className="flex-1 overflow-hidden h-full flex flex-col">
        {currentView === 'canvas' && <CanvasBoard />}
        {currentView === 'funnels' && <FunnelMode setView={setView} />}
        {currentView === 'tasks' && <KanbanBoard />}
        {currentView === 'notes' && <NotesBoard />}
        {currentView === 'schema' && <SchemaPanel />}
      </main>
    </div>
  );
}

export default function App() {
  return (
    <FlowProvider>
      <DashboardContent />
    </FlowProvider>
  );
}
