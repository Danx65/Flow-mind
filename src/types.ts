export type NodeType = 'Idea' | 'Funnel Step' | 'Task' | 'Note' | 'Strategy';

export interface CanvasNode {
  id: string;
  projectId: string;
  type: NodeType;
  label: string;
  description: string;
  position: { x: number; y: number };
  color: string;
  width?: number;
  height?: number;
}

export interface Connection {
  id: string;
  projectId: string;
  fromNodeId: string;
  toNodeId: string;
  label?: string;
}

export interface Task {
  id: string;
  projectId: string;
  title: string;
  description?: string;
  status: 'todo' | 'doing' | 'done';
  priority: 'low' | 'medium' | 'high';
  nodeId?: string;
  createdAt: string;
}

export interface Note {
  id: string;
  projectId: string;
  title: string;
  content: string;
  isPinned: boolean;
  nodeId?: string;
  createdAt: string;
}

export interface Project {
  id: string;
  name: string;
  description: string;
  createdAt: string;
  updatedAt: string;
}

export interface UserSession {
  id: string;
  email: string;
  name: string;
  isLoggedIn: boolean;
}

export interface FunnelTemplate {
  name: string;
  description: string;
  nodes: Omit<CanvasNode, 'id' | 'projectId'>[];
  connections: Omit<Connection, 'id' | 'projectId'>[];
}

export interface Profile {
  id: string;
  email: string;
  name: string;
  avatar_url?: string;
  created_at: string;
}
