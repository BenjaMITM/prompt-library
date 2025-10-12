import { supabase } from '../lib/supabase';
import type { ContextPackage } from '../types';

export interface AssistantProject {
  id: string;
  user_id: string;
  name: string;
  idea: string | null;
  status: 'context' | 'planning' | 'build' | 'review' | 'complete';
  context_summary: string | null;
  context_package: ContextPackage | null;
  architecture_overview: any;
  tasks_plan: any;
  prd_document_id: string | null;
  created_at: string;
  updated_at: string;
}

async function getAuthToken() {
  const {
    data: { session },
  } = await supabase.auth.getSession();

  if (!session?.access_token) {
    throw new Error('You must be signed in.');
  }

  return session.access_token;
}

async function fetchWithAuth(url: string, init: RequestInit = {}) {
  const token = await getAuthToken();
  const headers = new Headers(init.headers || {});
  headers.set('Authorization', `Bearer ${token}`);
  if (!headers.has('Content-Type') && init.body) {
    headers.set('Content-Type', 'application/json');
  }

  const response = await fetch(url, {
    ...init,
    headers,
  });

  if (!response.ok) {
    let message = 'Request failed';
    try {
      const data = await response.json();
      message = data?.error || message;
    } catch (error) {
      console.error('Failed to parse error response', error);
    }
    throw new Error(message);
  }

  return response.json();
}

export async function listAssistantProjects(): Promise<AssistantProject[]> {
  return fetchWithAuth('/api/assistant-projects');
}

export async function getAssistantProject(id: string): Promise<AssistantProject> {
  return fetchWithAuth(`/api/assistant-projects?id=${id}`);
}

export async function createAssistantProject(payload: { name: string; idea?: string | null }) {
  return fetchWithAuth('/api/assistant-projects', {
    method: 'POST',
    body: JSON.stringify(payload),
  });
}

export async function updateAssistantProject(id: string, updates: Partial<AssistantProject>) {
  return fetchWithAuth('/api/assistant-projects', {
    method: 'PATCH',
    body: JSON.stringify({ id, ...updates }),
  });
}
