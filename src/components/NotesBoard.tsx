'use client';

import React, { useState } from 'react';
import { useFlow } from '@/context/FlowContext';
import { Plus, Trash2, Pin, Search, FileText, Check, Edit2 } from 'lucide-react';

export const NotesBoard: React.FC = () => {
  const { notes, addNote, updateNote, deleteNote, nodes, activeProjectId } = useFlow();

  const [searchWord, setSearchWord] = useState('');
  const [newTitle, setNewTitle] = useState('');
  const [newContent, setNewContent] = useState('');
  const [pinOnCreate, setPinOnCreate] = useState(false);
  const [editingNoteId, setEditingNoteId] = useState<string | null>(null);
  const [tempTitle, setTempTitle] = useState('');
  const [tempContent, setTempContent] = useState('');

  const handleCreate = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newTitle.trim()) return;
    addNote(newTitle, newContent, pinOnCreate);
    setNewTitle('');
    setNewContent('');
    setPinOnCreate(false);
  };

  const handleStartEdit = (noteId: string, currentTitle: string, currentContent: string) => {
    setEditingNoteId(noteId);
    setTempTitle(currentTitle);
    setTempContent(currentContent);
  };

  const handleSaveEdit = (noteId: string) => {
    updateNote(noteId, { title: tempTitle, content: tempContent });
    setEditingNoteId(null);
  };

  const filteredNotes = notes.filter(
    n =>
      n.title.toLowerCase().includes(searchWord.toLowerCase()) ||
      n.content.toLowerCase().includes(searchWord.toLowerCase())
  );

  return (
    <div className="flex-1 flex flex-col h-screen bg-zinc-950 text-zinc-300 font-sans overflow-hidden">
      <header className="px-5 py-4 bg-zinc-900/40 border-b border-zinc-900 shrink-0 select-none flex items-center justify-between">
        <div>
          <h2 className="text-zinc-100 font-semibold text-sm">Quick Notepad</h2>
          <p className="text-xs text-zinc-500">Log copywriting frameworks, ad angles, and script strategies. Pin vital items to highlighted list.</p>
        </div>
      </header>

      <div className="flex-1 flex flex-col lg:flex-row p-6 gap-6 overflow-hidden">
        <div className="w-full lg:w-72 bg-zinc-900/30 border border-zinc-900 rounded-xl p-4 shrink-0 flex flex-col h-fit select-none">
          <h3 className="text-xs font-semibold text-zinc-200 mb-3 flex items-center gap-2">
            <Plus size={14} className="text-indigo-400" />
            <span>Draft Strategic Note</span>
          </h3>

          <form onSubmit={handleCreate} className="space-y-4">
            <div>
              <label className="block text-[10px] font-bold text-zinc-500 uppercase tracking-widest mb-1.5">Note Title</label>
              <input
                type="text"
                required
                placeholder="e.g., Conversion Copysheet"
                value={newTitle}
                onChange={e => setNewTitle(e.target.value)}
                className="w-full bg-zinc-900/80 border border-zinc-800 text-xs py-2 px-3 rounded focus:outline-none focus:border-indigo-500 text-zinc-200"
              />
            </div>

            <div>
              <label className="block text-[10px] font-bold text-zinc-500 uppercase tracking-widest mb-1.5">Content Notes</label>
              <textarea
                placeholder="Highlight hook, pricing tier options, down-sell formulas..."
                value={newContent}
                required
                onChange={e => setNewContent(e.target.value)}
                className="w-full bg-zinc-900/80 border border-zinc-800 text-xs py-2 px-3 rounded focus:outline-none focus:border-indigo-500 text-zinc-200 h-24 resize-none leading-relaxed"
              />
            </div>

            <div className="flex items-center gap-2">
              <input
                type="checkbox"
                id="pin-note-trigger"
                checked={pinOnCreate}
                onChange={e => setPinOnCreate(e.target.checked)}
                className="rounded border-zinc-800 bg-zinc-900 text-indigo-600 focus:ring-0 cursor-pointer"
              />
              <label htmlFor="pin-note-trigger" className="text-[11px] text-zinc-400 select-none cursor-pointer">
                Pin to prioritize
              </label>
            </div>

            <button
              type="submit"
              disabled={!newTitle.trim()}
              className="w-full bg-indigo-600 hover:bg-indigo-500 disabled:bg-zinc-800 disabled:text-zinc-600 text-white font-medium text-xs py-2 px-4 rounded transition-colors cursor-pointer"
            >
              Save Notes Sheet
            </button>
          </form>
        </div>

        <div className="flex-1 flex flex-col overflow-hidden">
          <div className="relative mb-4 shrink-0 select-none">
            <Search size={14} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-zinc-500" />
            <input
              type="text"
              placeholder="Search through ad copies, pricing formulas, and checklists..."
              value={searchWord}
              onChange={e => setSearchWord(e.target.value)}
              className="w-full bg-zinc-900 border border-zinc-850 focus:border-indigo-500 text-xs py-2 pl-10 pr-4 rounded-lg focus:outline-none text-zinc-200 shadow-sm"
            />
          </div>

          <div className="flex-1 overflow-y-auto grid grid-cols-1 md:grid-cols-2 gap-4 pr-1">
            {filteredNotes.map(note => {
              const isEditing = editingNoteId === note.id;

              return (
                <div
                  key={note.id}
                  className={`bg-zinc-950 border p-4 rounded-xl flex flex-col justify-between transition-colors relative min-h-[140px] group/card ${
                    note.isPinned ? 'border-indigo-500/20 shadow-[0_0_15px_rgba(124,58,237,0.03)]' : 'border-zinc-900/70 hover:border-zinc-800'
                  }`}
                >
                  <div>
                    <div className="flex items-center justify-between mb-2">
                      <div className="flex items-center gap-1.5">
                        <FileText size={13} className={note.isPinned ? 'text-indigo-400' : 'text-zinc-500'} />
                        <span className="text-[10px] text-zinc-600 font-mono">
                          {new Date(note.createdAt).toLocaleDateString()}
                        </span>
                      </div>

                      <div className="flex items-center gap-2">
                        <button
                          onClick={() => updateNote(note.id, { isPinned: !note.isPinned })}
                          className={`p-0.5 rounded cursor-pointer transition-colors ${note.isPinned ? 'text-indigo-400 hover:text-indigo-300' : 'text-zinc-600 hover:text-zinc-300'}`}
                          title={note.isPinned ? 'Unpin sheet' : 'Pin sheet'}
                        >
                          <Pin size={12} className={note.isPinned ? 'fill-indigo-400/20' : ''} />
                        </button>
                        <button
                          onClick={() => deleteNote(note.id)}
                          className="text-zinc-600 hover:text-rose-450 p-0.5 transition-colors cursor-pointer rounded"
                          title="Delete note sheet"
                        >
                          <Trash2 size={12} />
                        </button>
                      </div>
                    </div>

                    {isEditing ? (
                      <div className="space-y-2 mt-2">
                        <input
                          type="text"
                          value={tempTitle}
                          onChange={e => setTempTitle(e.target.value)}
                          className="w-full bg-zinc-900 border border-zinc-800 text-xs py-1 px-2 rounded focus:outline-none"
                        />
                        <textarea
                          value={tempContent}
                          onChange={e => setTempContent(e.target.value)}
                          className="w-full bg-zinc-900 border border-zinc-800 text-xs py-1.5 px-2 rounded focus:outline-none h-20 resize-none leading-relaxed"
                        />
                        <button
                          onClick={() => handleSaveEdit(note.id)}
                          className="bg-indigo-600 hover:bg-indigo-500 text-white font-medium text-[10px] px-2 py-1 rounded inline-flex items-center gap-1.5 cursor-pointer"
                        >
                          <Check size={11} />
                          Save Card
                        </button>
                      </div>
                    ) : (
                      <div className="mt-1">
                        <h4 className="text-zinc-100 font-bold text-xs flex items-center justify-between leading-snug">
                          {note.title}
                          <button
                            onClick={() => handleStartEdit(note.id, note.title, note.content)}
                            className="opacity-0 group-hover/card:opacity-100 text-zinc-500 hover:text-zinc-300 transition-opacity p-0.5"
                            title="Edit content sheet"
                          >
                            <Edit2 size={10} />
                          </button>
                        </h4>
                        <p className="text-zinc-400 text-[11px] leading-relaxed mt-2 whitespace-pre-wrap select-all">
                          {note.content}
                        </p>
                      </div>
                    )}
                  </div>
                </div>
              );
            })}

            {filteredNotes.length === 0 && (
              <div className="col-span-1 md:col-span-2 h-44 border border-dashed border-zinc-900 rounded-xl flex flex-col items-center justify-center p-4">
                <FileText size={20} className="text-zinc-700 mb-2" />
                <p className="text-[11px] text-zinc-600 font-mono italic text-center leading-relaxed">
                  No notes found matching query.<br />Create a checklist or draft content in the left panel.
                </p>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};
