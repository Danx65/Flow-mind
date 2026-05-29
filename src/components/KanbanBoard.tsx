'use client';

import React, { useState } from 'react';
import { useFlow } from '@/context/FlowContext';
import { Plus, Trash2, ArrowRightCircle, ArrowLeftCircle } from 'lucide-react';

export const KanbanBoard: React.FC = () => {
  const { tasks, addTask, updateTaskStatus, deleteTask, nodes, activeProjectId } = useFlow();

  const [newTaskTitle, setNewTaskTitle] = useState('');
  const [newPriority, setNewPriority] = useState<'low' | 'medium' | 'high'>('medium');
  const [linkNodeId, setLinkNodeId] = useState<string>('');

  const activeProjectNodes = nodes.filter(n => n.projectId === activeProjectId);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newTaskTitle.trim()) return;
    addTask(newTaskTitle, newPriority, linkNodeId || undefined);
    setNewTaskTitle('');
    setNewPriority('medium');
    setLinkNodeId('');
  };

  const columns = [
    { id: 'todo' as const, name: 'To Do', border: 'border-zinc-800' },
    { id: 'doing' as const, name: 'In Progress', border: 'border-indigo-600/20' },
    { id: 'done' as const, name: 'Completed', border: 'border-emerald-600/20' },
  ];

  const getPriorityBadgeColor = (p: string) => {
    switch (p) {
      case 'high':
        return 'bg-rose-500/10 text-rose-400 border border-rose-500/10';
      case 'medium':
        return 'bg-amber-500/10 text-amber-400 border border-amber-500/10';
      case 'low':
      default:
        return 'bg-zinc-800 text-zinc-400 border border-zinc-700/50';
    }
  };

  return (
    <div className="flex-1 flex flex-col h-screen bg-zinc-950 text-zinc-300 font-sans overflow-hidden">
      <header className="px-5 py-4 bg-zinc-900/40 border-b border-zinc-900 shrink-0 select-none flex items-center justify-between">
        <div>
          <h2 className="text-zinc-100 font-semibold text-sm">Task Kanban</h2>
          <p className="text-xs text-zinc-500">Track implementation and execution items. Optionally associate tasks with canvas whiteboard nodes.</p>
        </div>
      </header>

      <div className="flex-1 flex flex-col lg:flex-row p-6 gap-6 overflow-hidden">
        <div className="w-full lg:w-72 bg-zinc-900/30 border border-zinc-900 rounded-xl p-4 shrink-0 flex flex-col h-fit select-none">
          <h3 className="text-xs font-semibold text-zinc-200 mb-3 flex items-center gap-2">
            <Plus size={14} className="text-indigo-400" />
            <span>Create Action Item</span>
          </h3>

          <form onSubmit={handleSubmit} className="space-y-4">
            <div>
              <label className="block text-[10px] font-bold text-zinc-500 uppercase tracking-widest mb-1.5">Action Title</label>
              <input
                type="text"
                required
                placeholder="e.g., Wire e-book deliverable PDF"
                value={newTaskTitle}
                onChange={e => setNewTaskTitle(e.target.value)}
                className="w-full bg-zinc-900/80 border border-zinc-800 text-xs py-2 px-3 rounded focus:outline-none focus:border-indigo-500 text-zinc-200"
              />
            </div>

            <div className="grid grid-cols-1 gap-3">
              <div>
                <label className="block text-[10px] font-bold text-zinc-500 uppercase tracking-widest mb-1.5">Priority Level</label>
                <select
                  value={newPriority}
                  onChange={e => setNewPriority(e.target.value as any)}
                  className="w-full bg-zinc-900/80 border border-zinc-800 text-xs py-2 px-3 rounded text-zinc-200 cursor-pointer"
                >
                  <option value="low">Low Priority</option>
                  <option value="medium">Medium Priority</option>
                  <option value="high">High Priority</option>
                </select>
              </div>

              <div>
                <label className="block text-[10px] font-bold text-zinc-500 uppercase tracking-widest mb-1.5">Link canvas Node</label>
                <select
                  value={linkNodeId}
                  onChange={e => setLinkNodeId(e.target.value)}
                  className="w-full bg-zinc-900/80 border border-zinc-800 text-xs py-2 px-3 rounded text-zinc-200 cursor-pointer"
                >
                  <option value="">-- No Association --</option>
                  {activeProjectNodes.map(node => (
                    <option key={node.id} value={node.id}>
                      [{node.type}] {node.label}
                    </option>
                  ))}
                </select>
              </div>
            </div>

            <button
              type="submit"
              disabled={!newTaskTitle.trim()}
              className="w-full bg-indigo-600 hover:bg-indigo-500 disabled:bg-zinc-800 disabled:text-zinc-600 text-white font-medium text-xs py-2 px-4 rounded transition-colors cursor-pointer"
            >
              Add Task
            </button>
          </form>
        </div>

        <div className="flex-1 grid grid-cols-1 md:grid-cols-3 gap-4 overflow-y-auto pr-1">
          {columns.map(col => {
            const columnTasks = tasks.filter(t => t.status === col.id);
            return (
              <div key={col.id} className="flex flex-col bg-zinc-900/10 border border-zinc-900/80 rounded-xl max-h-[calc(100vh-200px)] lg:max-h-full overflow-hidden">
                <div className="px-4 py-3 bg-zinc-950 border-b border-zinc-900 flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    <span className={`w-1.5 h-1.5 rounded-full ${col.id === 'todo' ? 'bg-zinc-500' : col.id === 'doing' ? 'bg-indigo-500 animate-pulse' : 'bg-emerald-500'}`} />
                    <span className="text-xs font-semibold text-zinc-200 tracking-wide">{col.name}</span>
                  </div>
                  <span className="text-[10px] font-mono font-bold bg-zinc-900 text-zinc-500 px-2 py-0.5 rounded-full">{columnTasks.length}</span>
                </div>

                <div className="flex-1 overflow-y-auto p-3 space-y-2.5">
                  {columnTasks.map(task => {
                    const linkedNodeName = nodes.find(n => n.id === task.nodeId)?.label;
                    return (
                      <div key={task.id} className="bg-zinc-950 border border-zinc-900 p-3.5 rounded-lg flex flex-col justify-between hover:border-zinc-800 transition-colors select-none">
                        <div>
                          <div className="flex items-center justify-between mb-2">
                            <span className={`text-[8px] font-bold tracking-widest font-mono uppercase px-1.5 py-0.5 rounded ${getPriorityBadgeColor(task.priority)}`}>
                              {task.priority} Priority
                            </span>
                            <button onClick={() => deleteTask(task.id)} className="text-zinc-600 hover:text-rose-400 p-0.5 transition-colors cursor-pointer rounded" title="Delete task option">
                              <Trash2 size={11} />
                            </button>
                          </div>
                          <p className="text-zinc-100 text-xs font-semibold leading-relaxed">{task.title}</p>
                          {linkedNodeName && (
                            <div className="mt-2 text-[9px] text-indigo-400 font-medium inline-flex items-center gap-1 bg-indigo-950/20 px-1.5 py-0.5 rounded border border-indigo-950">
                              <span className="w-1 h-1 rounded-full bg-indigo-400" />
                              <span className="truncate max-w-[150px]">{linkedNodeName}</span>
                            </div>
                          )}
                        </div>

                        <div className="flex items-center justify-end gap-1.5 border-t border-zinc-900/80 mt-3 pt-2">
                          {col.id !== 'todo' && (
                            <button
                              onClick={() => {
                                const target = col.id === 'done' ? 'doing' : 'todo';
                                updateTaskStatus(task.id, target);
                              }}
                              className="text-zinc-500 hover:text-zinc-300 transition-colors cursor-pointer p-1 rounded hover:bg-zinc-900"
                              title="Move back"
                            >
                              <ArrowLeftCircle size={14} />
                            </button>
                          )}
                          {col.id !== 'done' && (
                            <button
                              onClick={() => {
                                const target = col.id === 'todo' ? 'doing' : 'done';
                                updateTaskStatus(task.id, target);
                              }}
                              className="text-zinc-500 hover:text-indigo-400 transition-colors cursor-pointer p-1 rounded hover:bg-zinc-900 flex items-center gap-1.5 text-[9px]"
                              title="Advance step"
                            >
                              <span>Next</span>
                              <ArrowRightCircle size={14} />
                            </button>
                          )}
                        </div>
                      </div>
                    );
                  })}

                  {columnTasks.length === 0 && (
                    <div className="h-28 border border-dashed border-zinc-900 rounded-lg flex items-center justify-center p-4">
                      <p className="text-[10px] text-zinc-600 font-mono italic text-center leading-relaxed">
                        Empty column.<br />Drag tasks or add new items.
                      </p>
                    </div>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
};
