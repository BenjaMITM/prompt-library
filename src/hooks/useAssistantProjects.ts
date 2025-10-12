import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { toast } from 'sonner';
import * as projectsApi from '../api/projects';
import type { AssistantProject } from '../api/projects';

export function useAssistantProjects() {
  return useQuery<AssistantProject[]>({
    queryKey: ['assistant-projects'],
    queryFn: projectsApi.listAssistantProjects,
  });
}

export function useAssistantProject(projectId?: string) {
  return useQuery<AssistantProject | null>({
    queryKey: ['assistant-project', projectId],
    queryFn: () => (projectId ? projectsApi.getAssistantProject(projectId) : Promise.resolve(null)),
    enabled: Boolean(projectId),
  });
}

export function useCreateAssistantProject() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: projectsApi.createAssistantProject,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['assistant-projects'] });
      toast.success('Project created');
    },
    onError: (error: Error) => {
      toast.error(error.message || 'Failed to create project');
    },
  });
}

export function useUpdateAssistantProject() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: ({ id, updates }: { id: string; updates: Partial<AssistantProject> }) =>
      projectsApi.updateAssistantProject(id, updates),
    onSuccess: (_, { id }) => {
      queryClient.invalidateQueries({ queryKey: ['assistant-projects'] });
      if (id) {
        queryClient.invalidateQueries({ queryKey: ['assistant-project', id] });
      }
    },
    onError: (error: Error) => {
      toast.error(error.message || 'Failed to update project');
    },
  });
}
