'use client';

import React, { createContext, useContext, useState, useEffect, useCallback } from 'react';
import { createClient } from '@/lib/supabase';
import type { RealtimePostgresChangesPayload } from '@supabase/supabase-js';
import {
  Project,
  CanvasNode,
  Connection,
  Task,
  Note,
  UserSession,
  NodeType,
} from '@/types';
import { templates } from '@/templates';

interface FlowContextType {
  session: UserSession;
  login: (email: string, name: string) => void;
  logout: () => void;
  loginWithSupabase: (email: string, password: string) => Promise<void>;
  registerWithSupabase: (email: string, password: string, name: string) => Promise<void>;
  authError: string | null;
  supabaseUser: any | null;

  projects: Project[];
  activeProjectId: string | null;
  setActiveProjectId: (id: string | null) => void;
  createProject: (name: string, description: string) => Project;
  deleteProject: (id: string) => void;

  nodes: CanvasNode[];
  connections: Connection[];
  addNode: (type: NodeType, label: string, position: { x: number; y: number }, color?: string) => CanvasNode;
  updateNode: (id: string, updates: Partial<CanvasNode>) => void;
  deleteNode: (id: string) => void;
  duplicateNode: (id: string) => void;
  connectNodes: (fromId: string, toId: string, label?: string) => void;
  deleteConnection: (id: string) => void;
  clearCanvas: () => void;
  loadTemplateOnCanvas: (templateKey: 'instagram' | 'whatsapp' | 'paid_traffic') => void;

  tasks: Task[];
  addTask: (title: string, priority?: 'low' | 'medium' | 'high', nodeId?: string) => Task;
  updateTaskStatus: (id: string, status: 'todo' | 'doing' | 'done') => void;
  deleteTask: (id: string) => void;

  notes: Note[];
  addNote: (title: string, content: string, isPinned?: boolean, nodeId?: string) => Note;
  updateNote: (id: string, updates: Partial<Note>) => void;
  deleteNote: (id: string) => void;

  isGeneratingAI: boolean;
  aiOutputWarning: string | null;
  generateWithAI: (concept: string) => Promise<boolean>;
}

const FlowContext = createContext<FlowContextType | undefined>(undefined);

const DEFAULT_ACCOUNT: UserSession = {
  id: 'usr-928',
  email: 'founder@flowmind.io',
  name: 'Alex Rivera',
  isLoggedIn: true,
};

export const FlowProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const supabase = typeof window !== 'undefined' ? createClient() : null;

  const [session, setSession] = useState<UserSession>(() => {
    if (typeof window === 'undefined') return DEFAULT_ACCOUNT;
    const saved = localStorage.getItem('fm_session');
    return saved ? JSON.parse(saved) : DEFAULT_ACCOUNT;
  });

  const [supabaseUser, setSupabaseUser] = useState<any | null>(null);
  const [authError, setAuthError] = useState<string | null>(null);

  const [projects, setProjects] = useState<Project[]>(() => {
    if (typeof window === 'undefined') return [];
    const saved = localStorage.getItem('fm_projects');
    if (saved) return JSON.parse(saved);
    return [
      {
        id: 'proj-demo-1',
        name: 'Quantum SaaS Marketing Blueprint',
        description: 'Multi-channel acquisition map and visual customer journey planner.',
        createdAt: new Date(Date.now() - 86400000 * 3).toISOString(),
        updatedAt: new Date().toISOString(),
      },
      {
        id: 'proj-demo-2',
        name: 'E-commerce Launch Funnel',
        description: 'Paid ads to squeeze page with structured up-sells and custom cart metrics.',
        createdAt: new Date(Date.now() - 86400000 * 5).toISOString(),
        updatedAt: new Date(Date.now() - 86400000 * 1).toISOString(),
      },
    ];
  });

  const [activeProjectId, setActiveProjectId] = useState<string | null>(() => {
    if (typeof window === 'undefined') return 'proj-demo-1';
    const saved = localStorage.getItem('fm_active_project');
    return saved || 'proj-demo-1';
  });

  const [nodes, setNodes] = useState<CanvasNode[]>([]);
  const [connections, setConnections] = useState<Connection[]>([]);
  const [tasks, setTasks] = useState<Task[]>([]);
  const [notes, setNotes] = useState<Note[]>([]);
  const [isGeneratingAI, setIsGeneratingAI] = useState(false);
  const [aiOutputWarning, setAiOutputWarning] = useState<string | null>(null);

  useEffect(() => {
    if (!supabase) return;
    supabase.auth.getUser().then(({ data: { user } }) => {
      if (user) {
        setSupabaseUser(user);
        setSession({
          id: user.id,
          email: user.email || '',
          name: user.user_metadata?.full_name || user.email?.split('@')[0] || 'User',
          isLoggedIn: true,
        });
      }
    });

    const { data: { subscription } } = supabase.auth.onAuthStateChange((event, session) => {
      if (session?.user) {
        setSupabaseUser(session.user);
        setSession({
          id: session.user.id,
          email: session.user.email || '',
          name: session.user.user_metadata?.full_name || session.user.email?.split('@')[0] || 'User',
          isLoggedIn: true,
        });
      } else {
        setSupabaseUser(null);
      }
    });

    return () => subscription.unsubscribe();
  }, []);

  useEffect(() => {
    if (typeof window !== 'undefined') {
      localStorage.setItem('fm_session', JSON.stringify(session));
    }
  }, [session]);

  useEffect(() => {
    if (typeof window !== 'undefined') {
      localStorage.setItem('fm_projects', JSON.stringify(projects));
    }
  }, [projects]);

  useEffect(() => {
    if (activeProjectId && typeof window !== 'undefined') {
      localStorage.setItem('fm_active_project', activeProjectId);
    }
  }, [activeProjectId]);

  const loadProjectData = useCallback((projectId: string) => {
    if (typeof window === 'undefined') return;

    const savedNodes = localStorage.getItem(`fm_nodes_${projectId}`);
    if (savedNodes) {
      setNodes(JSON.parse(savedNodes));
    } else if (projectId === 'proj-demo-1') {
      const defaultNodes: CanvasNode[] = [
        {
          id: 'node-1',
          projectId: 'proj-demo-1',
          type: 'Strategy',
          label: 'Instagram Live / Reels Traffic',
          description: 'Direct followers to trigger automation message by commenting the word WORKSPACE.',
          position: { x: 80, y: 160 },
          color: 'rose',
        },
        {
          id: 'node-2',
          projectId: 'proj-demo-1',
          type: 'Idea',
          label: 'Automated DM Funnel Dialogue',
          description: 'Bot qualifies leads in 3 steps: Current revenue, niche, and key bottle-neck.',
          position: { x: 340, y: 80 },
          color: 'violet',
        },
        {
          id: 'node-3',
          projectId: 'proj-demo-1',
          type: 'Funnel Step',
          label: 'Interactive ROI Assessment Page',
          description: 'Provide immediately calculated diagnostic score report with CTA to book strategy session.',
          position: { x: 600, y: 160 },
          color: 'sky',
        },
        {
          id: 'node-4',
          projectId: 'proj-demo-1',
          type: 'Task',
          label: 'Pre-call diagnostic review',
          description: 'Sales person inspects applicant answers inside CRM before initiating call.',
          position: { x: 860, y: 60 },
          color: 'zinc',
        },
        {
          id: 'node-5',
          projectId: 'proj-demo-1',
          type: 'Note',
          label: 'Follow up drip parameters',
          description: 'Deliver 3 case studies over automated WhatsApp sequences if booking form is abandoned.',
          position: { x: 600, y: 340 },
          color: 'zinc',
        },
        {
          id: 'node-6',
          projectId: 'proj-demo-1',
          type: 'Strategy',
          label: 'Enrolled Onboarding Page',
          description: 'Direct redirect to premium login credentials + customized starter video checklist.',
          position: { x: 1100, y: 160 },
          color: 'emerald',
        },
      ];
      setNodes(defaultNodes);
      localStorage.setItem(`fm_nodes_proj-demo-1`, JSON.stringify(defaultNodes));
    } else if (projectId === 'proj-demo-2') {
      const defaultNodes: CanvasNode[] = [
        {
          id: 'n2-1',
          projectId: 'proj-demo-2',
          type: 'Strategy',
          label: 'Google Shopping Feed Ads',
          description: 'High purchase intent traffic segment matching niche keywords.',
          position: { x: 100, y: 150 },
          color: 'sky',
        },
        {
          id: 'n2-2',
          projectId: 'proj-demo-2',
          type: 'Funnel Step',
          label: 'Bundle discount package landing',
          description: 'Clear buy 2 get 1 free package banner featuring high-fidelity product images.',
          position: { x: 400, y: 150 },
          color: 'violet',
        },
        {
          id: 'n2-3',
          projectId: 'proj-demo-2',
          type: 'Funnel Step',
          label: 'Stripe optimized checkout cart',
          description: 'Enable Google Pay and Apple Pay instant conversion sliders on checkout.',
          position: { x: 700, y: 150 },
          color: 'emerald',
        },
      ];
      setNodes(defaultNodes);
      localStorage.setItem(`fm_nodes_proj-demo-2`, JSON.stringify(defaultNodes));
    } else {
      setNodes([]);
    }

    const savedConns = localStorage.getItem(`fm_conns_${projectId}`);
    if (savedConns) {
      setConnections(JSON.parse(savedConns));
    } else if (projectId === 'proj-demo-1') {
      const defaultConns: Connection[] = [
        { id: 'c-1', projectId: 'proj-demo-1', fromNodeId: 'node-1', toNodeId: 'node-2', label: 'Comment trigger' },
        { id: 'c-2', projectId: 'proj-demo-1', fromNodeId: 'node-2', toNodeId: 'node-3', label: 'Link delivery' },
        { id: 'c-3', projectId: 'proj-demo-1', fromNodeId: 'node-3', toNodeId: 'node-4', label: 'Assessment complete' },
        { id: 'c-4', projectId: 'proj-demo-1', fromNodeId: 'node-3', toNodeId: 'node-5', label: 'Abandon' },
        { id: 'c-5', projectId: 'proj-demo-1', fromNodeId: 'node-4', toNodeId: 'node-6', label: 'Offer accepted' },
      ];
      setConnections(defaultConns);
      localStorage.setItem(`fm_conns_proj-demo-1`, JSON.stringify(defaultConns));
    } else if (projectId === 'proj-demo-2') {
      const defaultConns: Connection[] = [
        { id: 'c2-1', projectId: 'proj-demo-2', fromNodeId: 'n2-1', toNodeId: 'n2-2', label: 'Ad click' },
        { id: 'c2-2', projectId: 'proj-demo-2', fromNodeId: 'n2-2', toNodeId: 'n2-3', label: 'Add bundle' },
      ];
      setConnections(defaultConns);
      localStorage.setItem(`fm_conns_proj-demo-2`, JSON.stringify(defaultConns));
    } else {
      setConnections([]);
    }

    const savedTasks = localStorage.getItem(`fm_tasks_${projectId}`);
    if (savedTasks) {
      setTasks(JSON.parse(savedTasks));
    } else if (projectId === 'proj-demo-1') {
      const defaultTasks: Task[] = [
        {
          id: 'task-1',
          projectId: 'proj-demo-1',
          title: 'Configure ManyChat IG Welcome Flow keyword response triggers',
          description: 'Link the workspace keyword back to diagnostic questionnaire sequences.',
          status: 'done',
          priority: 'high',
          nodeId: 'node-2',
          createdAt: new Date().toISOString(),
        },
        {
          id: 'task-2',
          projectId: 'proj-demo-1',
          title: 'Integrate dynamic diagnostic calculator inside landing page HTML',
          description: 'Set formula parameters to score users out of 100 on funnel scale dimensions.',
          status: 'doing',
          priority: 'medium',
          nodeId: 'node-3',
          createdAt: new Date().toISOString(),
        },
        {
          id: 'task-3',
          projectId: 'proj-demo-1',
          title: 'Bootstrap post-launch automated retargeting ad sets',
          description: 'Setup tracking cookies matching optins that failed to choose slot.',
          status: 'todo',
          priority: 'low',
          createdAt: new Date().toISOString(),
        },
      ];
      setTasks(defaultTasks);
      localStorage.setItem(`fm_tasks_proj-demo-1`, JSON.stringify(defaultTasks));
    } else if (projectId === 'proj-demo-2') {
      const defaultTasks: Task[] = [
        {
          id: 't2-1',
          projectId: 'proj-demo-2',
          title: 'Verify pixel firing on checkout buy triggers',
          status: 'todo',
          priority: 'high',
          nodeId: 'n2-3',
          createdAt: new Date().toISOString(),
        },
      ];
      setTasks(defaultTasks);
      localStorage.setItem(`fm_tasks_proj-demo-2`, JSON.stringify(defaultTasks));
    } else {
      setTasks([]);
    }

    const savedNotes = localStorage.getItem(`fm_notes_${projectId}`);
    if (savedNotes) {
      setNotes(JSON.parse(savedNotes));
    } else if (projectId === 'proj-demo-1') {
      const defaultNotes: Note[] = [
        {
          id: 'note-sh-1',
          projectId: 'proj-demo-1',
          title: 'Frictions to eliminate',
          content: 'The 3-step diagnostic assessment has a 40% falloff. Reduce input boxes from 4 to 2 on first slider window.',
          isPinned: true,
          createdAt: new Date().toISOString(),
        },
        {
          id: 'note-sh-2',
          projectId: 'proj-demo-1',
          title: 'Color Codes guide',
          content: 'Green: Revenue Checkouts\nPurple: Lead Generators\nRed/Orange: Downsell/Safety links',
          isPinned: false,
          createdAt: new Date().toISOString(),
        },
      ];
      setNotes(defaultNotes);
      localStorage.setItem(`fm_notes_proj-demo-1`, JSON.stringify(defaultNotes));
    } else {
      setNotes([]);
    }
  }, []);

  useEffect(() => {
    if (activeProjectId) {
      loadProjectData(activeProjectId);
    } else {
      setNodes([]);
      setConnections([]);
      setTasks([]);
      setNotes([]);
    }
  }, [activeProjectId, loadProjectData]);

  useEffect(() => {
    if (activeProjectId && nodes.length > 0 && typeof window !== 'undefined') {
      localStorage.setItem(`fm_nodes_${activeProjectId}`, JSON.stringify(nodes));
    }
  }, [nodes, activeProjectId]);

  useEffect(() => {
    if (activeProjectId && connections.length > 0 && typeof window !== 'undefined') {
      localStorage.setItem(`fm_conns_${activeProjectId}`, JSON.stringify(connections));
    }
  }, [connections, activeProjectId]);

  useEffect(() => {
    if (activeProjectId && tasks.length > 0 && typeof window !== 'undefined') {
      localStorage.setItem(`fm_tasks_${activeProjectId}`, JSON.stringify(tasks));
    }
  }, [tasks, activeProjectId]);

  useEffect(() => {
    if (activeProjectId && notes.length > 0 && typeof window !== 'undefined') {
      localStorage.setItem(`fm_notes_${activeProjectId}`, JSON.stringify(notes));
    }
  }, [notes, activeProjectId]);

  const login = useCallback((email: string, name: string) => {
    setSession({
      id: 'usr-' + Math.floor(Math.random() * 1000),
      email,
      name,
      isLoggedIn: true,
    });
  }, []);

  const loginWithSupabase = useCallback(async (email: string, password: string) => {
    if (!supabase) return;
    setAuthError(null);
    const { data, error } = await supabase.auth.signInWithPassword({ email, password });
    if (error) {
      setAuthError(error.message);
      return;
    }
    if (data.user) {
      setSession({
        id: data.user.id,
        email: data.user.email || email,
        name: data.user.user_metadata?.full_name || email.split('@')[0],
        isLoggedIn: true,
      });
    }
  }, [supabase]);

  const registerWithSupabase = useCallback(async (email: string, password: string, name: string) => {
    if (!supabase) return;
    setAuthError(null);
    const { data, error } = await supabase.auth.signUp({
      email,
      password,
      options: { data: { full_name: name || email.split('@')[0] } },
    });
    if (error) {
      setAuthError(error.message);
      return;
    }
    if (data.user) {
      setSession({
        id: data.user.id,
        email: data.user.email || email,
        name: name || email.split('@')[0],
        isLoggedIn: true,
      });
    }
  }, [supabase]);

  const logout = useCallback(() => {
    if (supabase) {
      supabase.auth.signOut();
    }
    setSession({ id: '', email: '', name: '', isLoggedIn: false });
    setSupabaseUser(null);
  }, [supabase]);

  const createProject = useCallback((name: string, description: string) => {
    const newProj: Project = {
      id: 'proj-' + Math.floor(Math.random() * 100000),
      name,
      description,
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
    };
    setProjects(prev => [newProj, ...prev]);
    setActiveProjectId(newProj.id);
    return newProj;
  }, []);

  const deleteProject = useCallback((id: string) => {
    setProjects(prev => prev.filter(p => p.id !== id));
    if (typeof window !== 'undefined') {
      localStorage.removeItem(`fm_nodes_${id}`);
      localStorage.removeItem(`fm_conns_${id}`);
      localStorage.removeItem(`fm_tasks_${id}`);
      localStorage.removeItem(`fm_notes_${id}`);
    }
    setProjects(prev => {
      const remaining = prev.filter(p => p.id !== id);
      if (activeProjectId === id) {
        setActiveProjectId(remaining.length > 0 ? remaining[0].id : null);
      }
      return prev;
    });
  }, [activeProjectId]);

  const addNode = useCallback((type: NodeType, label: string, position: { x: number; y: number }, color = 'violet') => {
    if (!activeProjectId) throw new Error('No active workspace selected');
    const newNode: CanvasNode = {
      id: 'node-' + Math.floor(Math.random() * 1000000),
      projectId: activeProjectId,
      type,
      label,
      description: 'Double click to edit details or coordinates.',
      position,
      color,
    };
    setNodes(prev => [...prev, newNode]);
    return newNode;
  }, [activeProjectId]);

  const updateNode = useCallback((id: string, updates: Partial<CanvasNode>) => {
    setNodes(prev => prev.map(n => n.id === id ? { ...n, ...updates } : n));
  }, []);

  const deleteNode = useCallback((id: string) => {
    setNodes(prev => prev.filter(n => n.id !== id));
    setConnections(prev => prev.filter(c => c.fromNodeId !== id && c.toNodeId !== id));
    setTasks(prev => prev.map(t => t.nodeId === id ? { ...t, nodeId: undefined } : t));
    setNotes(prev => prev.map(n => n.nodeId === id ? { ...n, nodeId: undefined } : n));
  }, []);

  const duplicateNode = useCallback((id: string) => {
    const original = nodes.find(n => n.id === id);
    if (!original) return;
    const duplicated: CanvasNode = {
      ...original,
      id: 'node-' + Math.floor(Math.random() * 1000000),
      label: `${original.label} (Copy)`,
      position: { x: original.position.x + 40, y: original.position.y + 40 },
    };
    setNodes(prev => [...prev, duplicated]);
  }, [nodes]);

  const connectNodes = useCallback((fromNodeId: string, toNodeId: string, label?: string) => {
    if (!activeProjectId) return;
    if (fromNodeId === toNodeId) return;
    setConnections(prev => {
      const exists = prev.some(c => c.fromNodeId === fromNodeId && c.toNodeId === toNodeId);
      if (exists) return prev;
      const newConn: Connection = {
        id: 'conn-' + Math.floor(Math.random() * 1000000),
        projectId: activeProjectId,
        fromNodeId,
        toNodeId,
        label,
      };
      return [...prev, newConn];
    });
  }, [activeProjectId]);

  const deleteConnection = useCallback((id: string) => {
    setConnections(prev => prev.filter(c => c.id !== id));
  }, []);

  const clearCanvas = useCallback(() => {
    setNodes([]);
    setConnections([]);
  }, []);

  const loadTemplateOnCanvas = useCallback((templateKey: 'instagram' | 'whatsapp' | 'paid_traffic') => {
    if (!activeProjectId) return;
    const template = templates[templateKey];
    if (!template) return;

    const mapping: Record<string, string> = {};
    const createdNodes: CanvasNode[] = template.nodes.map((node, index) => {
      const generatedId = `temp-node-${Math.floor(Math.random() * 1000000)}`;
      mapping[index.toString()] = generatedId;
      return { ...node, id: generatedId, projectId: activeProjectId };
    });

    const createdConns: Connection[] = template.connections.map(conn => ({
      id: `temp-conn-${Math.floor(Math.random() * 1000000)}`,
      projectId: activeProjectId,
      fromNodeId: mapping[conn.fromNodeId],
      toNodeId: mapping[conn.toNodeId],
      label: conn.label,
    }));

    setNodes(createdNodes);
    setConnections(createdConns);

    const relevantTasks: Task[] = [
      {
        id: `temp-task-as-${Math.floor(Math.random() * 100000)}`,
        projectId: activeProjectId,
        title: `Implement tracking setup on [${template.name}]`,
        description: `Set up tracking analytics for nodes created: ${template.nodes.slice(0, 2).map(n => n.label).join(', ')}`,
        status: 'todo',
        priority: 'high',
        createdAt: new Date().toISOString(),
      },
      {
        id: `temp-task-md-${Math.floor(Math.random() * 100000)}`,
        projectId: activeProjectId,
        title: 'Customize step content descriptions inside FlowMind Canvas',
        description: 'Verify your checkout URLs, video assets, and calendar credentials coordinate accurately.',
        status: 'todo',
        priority: 'medium',
        createdAt: new Date().toISOString(),
      },
    ];
    setTasks(prev => [...relevantTasks, ...prev]);
  }, [activeProjectId]);

  const addTask = useCallback((title: string, priority: 'low' | 'medium' | 'high' = 'medium', nodeId?: string) => {
    if (!activeProjectId) throw new Error('No active workspace selected');
    const newTask: Task = {
      id: 'task-' + Math.floor(Math.random() * 1000000),
      projectId: activeProjectId,
      title,
      status: 'todo',
      priority,
      nodeId,
      createdAt: new Date().toISOString(),
    };
    setTasks(prev => [newTask, ...prev]);
    return newTask;
  }, [activeProjectId]);

  const updateTaskStatus = useCallback((id: string, status: 'todo' | 'doing' | 'done') => {
    setTasks(prev => prev.map(t => t.id === id ? { ...t, status } : t));
  }, []);

  const deleteTask = useCallback((id: string) => {
    setTasks(prev => prev.filter(t => t.id !== id));
  }, []);

  const addNote = useCallback((title: string, content: string, isPinned = false, nodeId?: string) => {
    if (!activeProjectId) throw new Error('No active workspace selected');
    const newNote: Note = {
      id: 'note-' + Math.floor(Math.random() * 1000000),
      projectId: activeProjectId,
      title,
      content,
      isPinned,
      nodeId,
      createdAt: new Date().toISOString(),
    };
    setNotes(prev => [newNote, ...prev]);
    return newNote;
  }, [activeProjectId]);

  const updateNote = useCallback((id: string, updates: Partial<Note>) => {
    setNotes(prev => prev.map(n => n.id === id ? { ...n, ...updates } : n));
  }, []);

  const deleteNote = useCallback((id: string) => {
    setNotes(prev => prev.filter(n => n.id !== id));
  }, []);

  const generateWithAI = useCallback(async (concept: string): Promise<boolean> => {
    if (!activeProjectId) return false;
    setIsGeneratingAI(true);
    setAiOutputWarning(null);

    try {
      const response = await fetch('/api/ai/generate', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ idea: concept }),
      });

      if (!response.ok) {
        throw new Error('HTTP response was not favorable');
      }

      const payload = await response.json();

      if (payload.warning) {
        setAiOutputWarning(payload.warning);
      }

      const fetchedNodes = payload.nodes || [];
      const fetchedConns = payload.connections || [];

      const mapping: Record<number, string> = {};

      const mappedNodes: CanvasNode[] = fetchedNodes.map((node: any, idx: number) => {
        const id = `ai-node-${Math.floor(Math.random() * 1000000)}`;
        mapping[idx] = id;
        return {
          id,
          projectId: activeProjectId,
          type: node.type || 'Idea',
          label: node.label || `Brainstorm step ${idx + 1}`,
          description: node.description || 'Generated and aligned via FlowMind AI',
          color: node.color || 'violet',
          position: { x: node.x || (100 + idx * 220), y: node.y || 150 },
        };
      });

      const mappedConns: Connection[] = fetchedConns.map((conn: any) => ({
        id: `ai-conn-${Math.floor(Math.random() * 1000000)}`,
        projectId: activeProjectId,
        fromNodeId: mapping[conn.fromIndex],
        toNodeId: mapping[conn.toIndex],
        label: conn.label || '',
      }));

      setNodes(mappedNodes);
      setConnections(mappedConns);

      const taskList: Task[] = fetchedNodes
        .filter((n: any, idx: number) => n.type === 'Task' || idx % 2 === 0)
        .slice(0, 3)
        .map((node: any, idx: number) => ({
          id: `ai-task-${Math.floor(Math.random() * 1000000)}`,
          projectId: activeProjectId,
          title: `Build & Launch: ${node.label}`,
          description: `Action item matching: "${node.description}"`,
          status: 'todo',
          priority: idx === 0 ? 'high' : ('medium' as 'low' | 'medium' | 'high'),
          nodeId: mapping[idx],
          createdAt: new Date().toISOString(),
        }));

      setTasks(prev => [...taskList, ...prev]);

      if (typeof window !== 'undefined') {
        localStorage.setItem(`fm_nodes_${activeProjectId}`, JSON.stringify(mappedNodes));
        localStorage.setItem(`fm_conns_${activeProjectId}`, JSON.stringify(mappedConns));
      }

      setIsGeneratingAI(false);
      return true;
    } catch (err) {
      console.error('AI API fetch error:', err);
      setIsGeneratingAI(false);
      return false;
    }
  }, [activeProjectId]);

  return (
    <FlowContext.Provider
      value={{
        session,
        login,
        logout,
        loginWithSupabase,
        registerWithSupabase,
        authError,
        supabaseUser,
        projects,
        activeProjectId,
        setActiveProjectId,
        createProject,
        deleteProject,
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
        tasks,
        addTask,
        updateTaskStatus,
        deleteTask,
        notes,
        addNote,
        updateNote,
        deleteNote,
        isGeneratingAI,
        aiOutputWarning,
        generateWithAI,
      }}
    >
      {children}
    </FlowContext.Provider>
  );
};

export const useFlow = () => {
  const context = useContext(FlowContext);
  if (context === undefined) {
    throw new Error('useFlow must be active within a FlowProvider wrapper');
  }
  return context;
};
