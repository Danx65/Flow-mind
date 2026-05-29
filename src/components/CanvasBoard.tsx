'use client';

import React, { useState, useRef } from 'react';
import { useFlow } from '@/context/FlowContext';
import { CanvasNode, NodeType } from '@/types';
import {
  Plus,
  Minus,
  RotateCcw,
  Trash2,
  Copy,
  Link2,
  Sparkles,
  Edit3,
  Check,
  X,
  FolderOpen,
  ArrowRight,
} from 'lucide-react';

export const CanvasBoard: React.FC = () => {
  const {
    nodes,
    connections,
    addNode,
    updateNode,
    deleteNode,
    duplicateNode,
    connectNodes,
    deleteConnection,
    clearCanvas,
    loadTemplateOnCanvas,
    isGeneratingAI,
    aiOutputWarning,
    generateWithAI,
    activeProjectId,
    projects,
  } = useFlow();

  const activeProject = projects.find(p => p.id === activeProjectId);

  const [zoom, setZoom] = useState(1);
  const [pan, setPan] = useState({ x: 0, y: 0 });
  const [isPanning, setIsPanning] = useState(false);
  const [panStart, setPanStart] = useState({ x: 0, y: 0 });
  const [connectSourceId, setConnectSourceId] = useState<string | null>(null);
  const [draggedNodeId, setDraggedNodeId] = useState<string | null>(null);
  const [dragOffset, setDragOffset] = useState({ x: 0, y: 0 });
  const [editingNode, setEditingNode] = useState<CanvasNode | null>(null);
  const [editLabel, setEditLabel] = useState('');
  const [editDesc, setEditDesc] = useState('');
  const [editType, setEditType] = useState<NodeType>('Idea');
  const [editColor, setEditColor] = useState('violet');
  const [aiPrompt, setAiPrompt] = useState('');
  const [aiStatusMessage, setAiStatusMessage] = useState<string | null>(null);

  const containerRef = useRef<HTMLDivElement>(null);

  const handleCanvasDoubleClick = (e: React.MouseEvent) => {
    if (e.target !== containerRef.current && !(e.target as HTMLElement).classList.contains('canvas-grid-bg')) {
      return;
    }
    if (!activeProjectId) return;
    const rect = containerRef.current?.getBoundingClientRect();
    if (!rect) return;
    const canvasX = (e.clientX - rect.left - pan.x) / zoom;
    const canvasY = (e.clientY - rect.top - pan.y) / zoom;
    addNode('Idea', 'Double click to edit topic', { x: Math.round(canvasX - 100), y: Math.round(canvasY - 30) });
  };

  const handleMouseDown = (e: React.MouseEvent) => {
    const isBlank = e.target === containerRef.current || (e.target as HTMLElement).classList.contains('canvas-grid-bg');
    if (!isBlank && e.button !== 1) return;
    setIsPanning(true);
    setPanStart({ x: e.clientX - pan.x, y: e.clientY - pan.y });
  };

  const handleMouseMove = (e: React.MouseEvent) => {
    if (isPanning) {
      setPan({ x: e.clientX - panStart.x, y: e.clientY - panStart.y });
    } else if (draggedNodeId) {
      const rect = containerRef.current?.getBoundingClientRect();
      if (!rect) return;
      const mouseXInCanvas = (e.clientX - rect.left - pan.x) / zoom;
      const mouseYInCanvas = (e.clientY - rect.top - pan.y) / zoom;
      updateNode(draggedNodeId, {
        position: {
          x: Math.round(mouseXInCanvas - dragOffset.x),
          y: Math.round(mouseYInCanvas - dragOffset.y),
        },
      });
    }
  };

  const handleMouseUp = () => {
    setIsPanning(false);
    setDraggedNodeId(null);
  };

  const handleNodeDragStart = (e: React.MouseEvent, node: CanvasNode) => {
    e.stopPropagation();
    if (e.button !== 0) return;
    setDraggedNodeId(node.id);
    const rect = containerRef.current?.getBoundingClientRect();
    if (!rect) return;
    const mouseXInCanvas = (e.clientX - rect.left - pan.x) / zoom;
    const mouseYInCanvas = (e.clientY - rect.top - pan.y) / zoom;
    setDragOffset({
      x: mouseXInCanvas - node.position.x,
      y: mouseYInCanvas - node.position.y,
    });
  };

  const handleConnectTrigger = (nodeId: string, e: React.MouseEvent) => {
    e.stopPropagation();
    if (!connectSourceId) {
      setConnectSourceId(nodeId);
    } else {
      if (connectSourceId !== nodeId) {
        const label = prompt('Enter an action label for this line connector (optional):') || '';
        connectNodes(connectSourceId, nodeId, label);
      }
      setConnectSourceId(null);
    }
  };

  const handleApplyNodeEdit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!editingNode) return;
    updateNode(editingNode.id, {
      label: editLabel,
      description: editDesc,
      type: editType,
      color: editColor,
    });
    setEditingNode(null);
  };

  const handleAIGenerationSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!aiPrompt.trim() || isGeneratingAI) return;
    setAiStatusMessage('Analyzing campaign ideas & positioning with Gemini...');
    const success = await generateWithAI(aiPrompt);
    if (success) {
      setAiPrompt('');
      setAiStatusMessage('Generative flow drawn on infinite board beautifully.');
      setTimeout(() => setAiStatusMessage(null), 5000);
    } else {
      setAiStatusMessage('Fitted local backup model due to API delays. Complete flow arranged!');
      setTimeout(() => setAiStatusMessage(null), 5000);
    }
  };

  const getColorClasses = (color: string) => {
    switch (color) {
      case 'rose':
        return 'border-rose-500/50 bg-rose-950/20 text-rose-200 shadow-[0_0_15px_rgba(244,63,94,0.15)]';
      case 'emerald':
        return 'border-emerald-500/50 bg-emerald-950/20 text-emerald-200 shadow-[0_0_15px_rgba(16,185,129,0.15)]';
      case 'amber':
        return 'border-amber-500/50 bg-amber-950/20 text-amber-200 shadow-[0_0_15px_rgba(245,158,11,0.15)]';
      case 'sky':
        return 'border-sky-500/50 bg-sky-950/20 text-sky-200 shadow-[0_0_15px_rgba(14,165,233,0.15)]';
      case 'violet':
      default:
        return 'border-violet-500/50 bg-violet-950/20 text-violet-200 shadow-[0_0_15px_rgba(124,58,237,0.15)]';
      case 'zinc':
        return 'border-zinc-750 bg-zinc-900/60 text-zinc-300 shadow-none';
    }
  };

  const getTypeBadgeColor = (type: NodeType) => {
    switch (type) {
      case 'Strategy':
        return 'bg-rose-500/10 text-rose-400 border border-rose-500/10';
      case 'Funnel Step':
        return 'bg-violet-500/10 text-violet-400 border border-violet-500/10';
      case 'Idea':
        return 'bg-sky-500/10 text-sky-400 border border-sky-500/10';
      case 'Task':
        return 'bg-zinc-500/10 text-zinc-400 border border-zinc-500/10';
      case 'Note':
        return 'bg-amber-500/10 text-amber-400 border border-amber-500/10';
    }
  };

  const zoomIn = () => setZoom(z => Math.min(2, z + 0.1));
  const zoomOut = () => setZoom(z => Math.max(0.5, z - 0.1));
  const resetZoom = () => {
    setZoom(1);
    setPan({ x: 0, y: 0 });
    setConnectSourceId(null);
  };

  return (
    <div className="flex-1 flex flex-col h-screen relative bg-zinc-950 overflow-hidden font-sans select-none">
      <header className="px-5 py-4 bg-zinc-900/30 border-b border-zinc-900/85 flex items-center justify-between shrink-0 z-10">
        <div>
          <div className="flex items-center gap-2">
            <span className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse" />
            <h2 className="text-zinc-100 font-semibold text-sm truncate max-w-xs sm:max-w-md">
              {activeProject ? activeProject.name : 'No Campaign Selected'}
            </h2>
          </div>
          <p className="text-xs text-zinc-500 truncate mt-0.5 max-w-sm">
            {activeProject ? activeProject.description : 'Please create or choose a project workspace model from the left.'}
          </p>
        </div>

        <div className="flex items-center gap-2">
          <div className="bg-zinc-900 text-[11px] text-zinc-400 px-3 py-1.5 rounded-lg border border-zinc-800 flex items-center gap-2">
            <FolderOpen size={13} className="text-zinc-500" />
            <span className="font-medium text-zinc-300">Templates:</span>
            <button onClick={() => loadTemplateOnCanvas('instagram')} className="text-zinc-400 hover:text-white transition-colors cursor-pointer px-1">
              Instagram
            </button>
            <span className="text-zinc-700">|</span>
            <button onClick={() => loadTemplateOnCanvas('whatsapp')} className="text-zinc-400 hover:text-white transition-colors cursor-pointer px-1">
              WhatsApp
            </button>
            <span className="text-zinc-700">|</span>
            <button onClick={() => loadTemplateOnCanvas('paid_traffic')} className="text-zinc-400 hover:text-white transition-colors cursor-pointer px-1">
              Direct Paid
            </button>
          </div>

          <button
            onClick={() => {
              if (confirm('Verify: Do you want to remove all nodes and paths from this workspace canvas?')) {
                clearCanvas();
              }
            }}
            className="px-2.5 py-1.5 text-xs font-semibold rounded-lg bg-zinc-900/60 hover:bg-rose-950/20 text-zinc-400 hover:text-rose-400 border border-zinc-800 hover:border-rose-900/50 transition-all cursor-pointer"
          >
            Clear Whiteboard
          </button>
        </div>
      </header>

      <div
        ref={containerRef}
        onMouseDown={handleMouseDown}
        onMouseMove={handleMouseMove}
        onMouseUp={handleMouseUp}
        onDoubleClick={handleCanvasDoubleClick}
        className="flex-1 relative cursor-grab overflow-hidden active:cursor-grabbing text-zinc-300 canvas-grid-bg"
        style={{
          boxSizing: 'border-box',
          backgroundImage: 'radial-gradient(circle at 10px 10px, rgba(124, 58, 237, 0.04) 1px, transparent 0)',
          backgroundSize: '24px 24px',
          backgroundPosition: `${pan.x}px ${pan.y}px`,
        }}
      >
        <svg className="absolute inset-0 pointer-events-none z-0" style={{ width: '100%', height: '100%' }}>
          <defs>
            <marker id="arrowhead" markerWidth="8" markerHeight="6" refX="8" refY="3" orientation="auto">
              <polygon points="0 0, 8 3, 0 6" fill="#7C3AED" />
            </marker>
            <marker id="arrowhead-highlight" markerWidth="8" markerHeight="6" refX="8" refY="3" orientation="auto">
              <polygon points="0 0, 8 3, 0 6" fill="#A78BFA" />
            </marker>
          </defs>

          <g transform={`translate(${pan.x}, ${pan.y}) scale(${zoom})`}>
            {connections.map(conn => {
              const fromNode = nodes.find(n => n.id === conn.fromNodeId);
              const toNode = nodes.find(n => n.id === conn.toNodeId);
              if (!fromNode || !toNode) return null;

              const nodeWidth = 240;
              const nodeHeight = 110;
              const startX = fromNode.position.x + nodeWidth;
              const startY = fromNode.position.y + nodeHeight / 2;
              const endX = toNode.position.x;
              const endY = toNode.position.y + nodeHeight / 2;
              const dx = Math.abs(endX - startX) * 0.5;
              const pathD = `M ${startX} ${startY} C ${startX + dx} ${startY}, ${endX - dx} ${endY}, ${endX} ${endY}`;

              return (
                <g key={conn.id} className="pointer-events-auto group/line cursor-pointer">
                  <path
                    d={pathD}
                    fill="none"
                    stroke="transparent"
                    strokeWidth="12"
                    onClick={e => {
                      e.stopPropagation();
                      if (confirm('Disconnect this logical path?')) deleteConnection(conn.id);
                    }}
                  />
                  <path
                    d={pathD}
                    fill="none"
                    stroke="#7C3AED"
                    strokeWidth="1.8"
                    strokeDasharray={fromNode.type === 'Strategy' ? '4,4' : undefined}
                    markerEnd="url(#arrowhead)"
                    className="transition-all duration-200 group-hover/line:stroke-violet-400 group-hover/line:stroke-[2.5]"
                  />
                  {conn.label && (
                    <foreignObject
                      x={Math.round((startX + endX) / 2 - 60)}
                      y={Math.round((startY + endY) / 2 - 12)}
                      width="120"
                      height="24"
                      className="overflow-visible"
                    >
                      <div className="bg-zinc-950 border border-zinc-800 text-[9px] text-zinc-400 px-1.5 py-0.5 rounded shadow-sm text-center font-mono font-medium truncate select-none border-violet-900/30">
                        {conn.label}
                      </div>
                    </foreignObject>
                  )}
                </g>
              );
            })}
          </g>
        </svg>

        <div
          className="absolute inset-0 pointer-events-none"
          style={{
            transform: `translate(${pan.x}px, ${pan.y}px) scale(${zoom})`,
            transformOrigin: '0 0',
          }}
        >
          {nodes.map(node => {
            const isTargetOfConnectSource = connectSourceId && connectSourceId !== node.id;
            const isCurrentConnectSource = connectSourceId === node.id;
            const customStyleClasses = getColorClasses(node.color);

            return (
              <div
                key={node.id}
                onMouseDown={e => handleNodeDragStart(e, node)}
                className={`absolute w-[240px] pointer-events-auto rounded-xl border p-3 flex flex-col justify-between transition-shadow cursor-grab active:cursor-grabbing backdrop-blur-md select-none group/node min-h-[115px] ${customStyleClasses} ${
                  isCurrentConnectSource ? 'ring-2 ring-violet-500 border-transparent shadow-[0_0_20px_rgba(124,58,237,0.3)] animate-pulse' : ''
                } ${
                  isTargetOfConnectSource ? 'ring-1 ring-violet-400/40 hover:ring-violet-500 cursor-alias' : ''
                }`}
                style={{
                  left: `${node.position.x}px`,
                  top: `${node.position.y}px`,
                  transition: draggedNodeId === node.id ? 'none' : 'transform 100ms ease, box-shadow 150ms ease, border-color 150ms ease',
                }}
              >
                <div>
                  <div className="flex items-center justify-between mb-1.5 shrink-0">
                    <span className={`text-[8px] font-bold px-1.5 py-0.5 rounded tracking-widest font-mono uppercase ${getTypeBadgeColor(node.type)}`}>
                      {node.type}
                    </span>

                    <div className="opacity-0 group-hover/node:opacity-100 flex items-center gap-1 transition-opacity">
                      <button
                        onClick={e => { e.stopPropagation(); duplicateNode(node.id); }}
                        title="Duplicate visual block"
                        className="p-1 rounded bg-zinc-950/50 hover:bg-zinc-800 text-zinc-400 hover:text-zinc-100 cursor-pointer"
                      >
                        <Copy size={11} />
                      </button>
                      <button
                        onClick={e => {
                          e.stopPropagation();
                          setEditLabel(node.label);
                          setEditDesc(node.description);
                          setEditType(node.type);
                          setEditColor(node.color);
                          setEditingNode(node);
                        }}
                        title="Edit Node details"
                        className="p-1 rounded bg-zinc-950/50 hover:bg-zinc-800 text-zinc-400 hover:text-indigo-400 cursor-pointer"
                      >
                        <Edit3 size={11} />
                      </button>
                      <button
                        onClick={e => { e.stopPropagation(); deleteNode(node.id); }}
                        title="Remove Node"
                        className="p-1 rounded bg-zinc-950/50 hover:bg-zinc-800 text-zinc-400 hover:text-rose-400 cursor-pointer"
                      >
                        <Trash2 size={11} />
                      </button>
                    </div>
                  </div>

                  <h4 className="text-zinc-100 text-[12px] font-bold tracking-tight leading-tight line-clamp-1 truncate group-hover/node:text-indigo-200 transition-colors">
                    {node.label}
                  </h4>
                  <p className="text-zinc-400 text-[10px] leading-relaxed mt-1 line-clamp-2 select-all h-7 overflow-hidden">
                    {node.description}
                  </p>
                </div>

                <div className="flex items-center justify-between border-t border-zinc-800/50 mt-2.5 pt-2 shrink-0">
                  <span className="text-[8px] font-mono text-zinc-600">
                    X: {node.position.x} Y: {node.position.y}
                  </span>

                  <button
                    onClick={e => handleConnectTrigger(node.id, e)}
                    className={`flex items-center gap-1 text-[9px] font-medium px-1.5 py-0.5 rounded cursor-pointer transition-colors ${
                      isCurrentConnectSource
                        ? 'bg-violet-600 text-white shadow-sm'
                        : isTargetOfConnectSource
                        ? 'bg-indigo-600/30 text-indigo-300 border border-indigo-500/20'
                        : 'bg-zinc-950/80 hover:bg-indigo-600 hover:text-white border border-zinc-800 text-zinc-400'
                    }`}
                    title={isCurrentConnectSource ? 'Click other node to complete link' : 'Click to trace connection arrow'}
                  >
                    <Link2 size={10} />
                    <span>{isCurrentConnectSource ? 'Target...' : isTargetOfConnectSource ? 'To node' : 'Link'}</span>
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      </div>

      <div className="absolute bottom-5 left-5 z-20 flex bg-zinc-950/90 border border-zinc-800 rounded-lg p-1 items-center gap-1 shadow-[0_4px_24px_rgba(0,0,0,0.5)] backdrop-blur-md">
        <button onClick={zoomOut} className="p-1.5 rounded hover:bg-zinc-800 text-zinc-400 hover:text-zinc-200 transition-colors cursor-pointer" title="Zoom Out">
          <Minus size={13} />
        </button>
        <span className="text-[10px] font-mono text-zinc-400 px-1.5 select-none tracking-tight">
          {Math.round(zoom * 100)}%
        </span>
        <button onClick={zoomIn} className="p-1.5 rounded hover:bg-zinc-800 text-zinc-400 hover:text-zinc-200 transition-colors cursor-pointer" title="Zoom In">
          <Plus size={13} />
        </button>
        <div className="w-[1px] h-4 bg-zinc-800 self-center" />
        <button onClick={resetZoom} className="p-1.5 rounded hover:bg-zinc-800 text-zinc-400 hover:text-zinc-200 transition-colors cursor-pointer flex items-center gap-1 text-[10px] px-2 font-medium" title="Reset Zoom to 100%">
          <RotateCcw size={12} />
          Reset
        </button>
      </div>

      <div className="absolute top-18 right-5 z-20 w-80 sm:w-96 bg-zinc-950/90 border border-zinc-800/90 rounded-xl p-4 shadow-[0_10px_35px_rgba(124,58,237,0.12)] backdrop-blur-md">
        <div className="flex items-center gap-2 mb-2">
          <Sparkles size={14} className="text-violet-400 shadow-sm" />
          <h4 className="text-zinc-200 text-xs font-semibold">Gemini Funnel Architect</h4>
        </div>
        <p className="text-[10px] text-zinc-500 mb-3 leading-relaxed">
          Describe any product idea. FlowMind will write the complete funnel map, nodes, descriptions and task items.
        </p>

        <form onSubmit={handleAIGenerationSubmit} className="space-y-2">
          <div className="relative">
            <input
              type="text"
              required
              disabled={isGeneratingAI}
              placeholder="e.g., I want to sell pizza on Instagram"
              value={aiPrompt}
              onChange={e => setAiPrompt(e.target.value)}
              className="w-full bg-zinc-900 border border-zinc-800 focus:border-violet-500/50 rounded-lg text-xs py-2 pl-3 pr-12 focus:outline-none placeholder-zinc-600 text-zinc-100"
            />
            <button
              type="submit"
              disabled={isGeneratingAI || !aiPrompt.trim()}
              className="absolute right-1 top-1 bottom-1 px-2 text-[10px] font-semibold bg-indigo-600 hover:bg-indigo-500 disabled:bg-zinc-800 disabled:text-zinc-650 text-white rounded-md transition-colors cursor-pointer flex items-center"
            >
              Draw
            </button>
          </div>
        </form>

        {aiStatusMessage && (
          <div className="mt-2.5 bg-zinc-900/50 rounded-lg p-2 border border-zinc-800 flex items-start gap-1.5 select-none">
            <span className="w-2 h-2 rounded-full bg-violet-400 animate-ping mt-1 shrink-0" />
            <p className="text-[10px] text-violet-300 font-mono leading-tight">{aiStatusMessage}</p>
          </div>
        )}

        {aiOutputWarning && (
          <div className="mt-2.5 bg-indigo-950/20 rounded-lg p-2 border border-indigo-900/30 flex items-start gap-1.5 select-none">
            <span className="w-1.5 h-1.5 rounded-full bg-indigo-400 mt-1.5 shrink-0" />
            <p className="text-[9px] text-indigo-300 leading-normal">{aiOutputWarning}</p>
          </div>
        )}
      </div>

      {editingNode && (
        <div className="fixed inset-0 bg-black/80 backdrop-blur-sm z-50 flex items-center justify-center p-4">
          <div className="w-full max-w-md bg-zinc-950 border border-zinc-800 rounded-xl p-5 shadow-[0_0_50px_rgba(0,0,0,0.6)] text-zinc-200">
            <div className="flex items-center justify-between mb-4">
              <h3 className="text-sm font-semibold text-zinc-100">Update Canvas Elements</h3>
              <button onClick={() => setEditingNode(null)} className="text-zinc-500 hover:text-zinc-300 transition-colors cursor-pointer p-0.5">
                <X size={15} />
              </button>
            </div>

            <form onSubmit={handleApplyNodeEdit} className="space-y-4">
              <div>
                <label className="block text-[10px] font-bold text-zinc-500 uppercase tracking-widest mb-1.5">Label Title</label>
                <input
                  type="text"
                  required
                  value={editLabel}
                  onChange={e => setEditLabel(e.target.value)}
                  className="w-full bg-zinc-900 border border-zinc-800 focus:outline-none focus:border-indigo-500 rounded-md text-xs py-2 px-3 text-zinc-100"
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-[10px] font-bold text-zinc-500 uppercase tracking-widest mb-1.5">Type Mode</label>
                  <select
                    value={editType}
                    onChange={e => setEditType(e.target.value as NodeType)}
                    className="w-full bg-zinc-900 border border-zinc-800 focus:outline-none focus:border-indigo-500 rounded-md text-xs py-2 px-3 text-zinc-100 cursor-pointer"
                  >
                    <option value="Idea">Idea</option>
                    <option value="Funnel Step">Funnel Step</option>
                    <option value="Task">Task</option>
                    <option value="Note">Note</option>
                    <option value="Strategy">Strategy</option>
                  </select>
                </div>

                <div>
                  <label className="block text-[10px] font-bold text-zinc-500 uppercase tracking-widest mb-1.5">Visual Accent</label>
                  <select
                    value={editColor}
                    onChange={e => setEditColor(e.target.value)}
                    className="w-full bg-zinc-900 border border-zinc-800 focus:outline-none focus:border-indigo-500 rounded-md text-xs py-2 px-3 text-zinc-100 cursor-pointer"
                  >
                    <option value="violet">Violet Accent</option>
                    <option value="emerald">Emerald Success</option>
                    <option value="rose">Rose Traffic</option>
                    <option value="sky">Sky Portal</option>
                    <option value="amber">Amber Action</option>
                    <option value="zinc">Zinc Minimal</option>
                  </select>
                </div>
              </div>

              <div>
                <label className="block text-[10px] font-bold text-zinc-500 uppercase tracking-widest mb-1.5">Tactic Pitch & Description</label>
                <textarea
                  required
                  value={editDesc}
                  onChange={e => setEditDesc(e.target.value)}
                  className="w-full bg-zinc-900 border border-zinc-800 focus:outline-none focus:border-indigo-500 rounded-md text-xs py-2 px-3 text-zinc-100 h-20 resize-none leading-relaxed"
                />
              </div>

              <div className="flex justify-end gap-2 pt-2">
                <button type="button" onClick={() => setEditingNode(null)} className="px-3.5 py-1.5 rounded bg-zinc-900 hover:bg-zinc-800 text-zinc-400 hover:text-zinc-200 text-xs transition-colors cursor-pointer font-medium">
                  Discard
                </button>
                <button type="submit" className="px-3.5 py-1.5 rounded bg-indigo-600 hover:bg-indigo-500 text-white font-medium text-xs transition-colors cursor-pointer">
                  Save Changes
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};
