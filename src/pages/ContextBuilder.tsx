import { useEffect, useState } from 'react';
import { useParams, useNavigate, Link } from 'react-router-dom';
import { AppLayout } from '../components/layout/AppLayout';
import { PRDStepIdea } from '../components/prd/PRDStepIdea';
import { useContextPackage, useContextQuestions } from '../hooks/useContextAssistant';
import { useAssistantProject, useUpdateAssistantProject } from '../hooks/useAssistantProjects';
import type { ContextPackage, ContextQuestion } from '../types';
import { clearBlueprintSnapshot, clearTasksSnapshot, saveContextPackage } from '../lib/assistantStorage';
import { Button } from '../components/ui/Button';
import { Loader2 } from 'lucide-react';
import { toast } from 'sonner';

export function ContextBuilder() {
  const { projectId } = useParams<{ projectId: string }>();
  const navigate = useNavigate();
  const [idea, setIdea] = useState('');
  const [questions, setQuestions] = useState<ContextQuestion[]>([]);
  const [contextPackage, setContextPackage] = useState<ContextPackage | null>(null);

  const questionsMutation = useContextQuestions();
  const packageMutation = useContextPackage();
  const updateProject = useUpdateAssistantProject();
  const projectQuery = useAssistantProject(projectId);

  useEffect(() => {
    if (!projectId) return;

    if (projectQuery.data) {
      const project = projectQuery.data;
      setIdea(project.idea || project.context_summary || project.name || '');
      if (project.context_package) {
        setContextPackage(project.context_package);
        saveContextPackage(project.context_package);
      }
    }
  }, [projectId, projectQuery.data]);

  useEffect(() => {
    if (!projectId && projectQuery.isFetched) {
      toast.error('Select a project first.');
      navigate('/assistant');
    }
  }, [projectId, projectQuery.isFetched, navigate]);

  const handleGenerateQuestions = async () => {
    if (!idea.trim()) return;

    try {
      const result = await questionsMutation.mutateAsync(idea.trim());
      setQuestions(result);
      setContextPackage(null);
    } catch {
      // handled by hook toast
    }
  };

  const handleGeneratePackage = async (
    answers: Array<{ id: string; question: string; answer: string }>
  ) => {
    if (!idea.trim()) return;

    try {
      const result = await packageMutation.mutateAsync({
        idea: idea.trim(),
        answers: answers.filter((item) => item.answer.trim().length > 0),
      });

      setContextPackage(result);
      saveContextPackage(result);
      clearBlueprintSnapshot();
      clearTasksSnapshot();

       if (projectId) {
        await updateProject.mutateAsync({
          id: projectId,
          updates: {
            idea: idea.trim(),
            context_summary: result.summary,
            context_package: result,
            status: 'planning',
          },
        });
      }
    } catch {
      // handled by hook toast
    }
  };

  return (
    <AppLayout>
      <div className="space-y-8">
        <header className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
          <div className="space-y-2">
            <p className="text-sm uppercase tracking-[0.2em] text-purple-300">Project Assistant</p>
            <h1 className="text-3xl font-bold bg-gradient-to-r from-purple-400 to-fuchsia-400 bg-clip-text text-transparent">
              Context Builder
            </h1>
            <p className="text-gray-300 max-w-3xl">
              Capture your idea, answer a few smart questions, and get a complete context bundle for Claude, Cursor, or ChatGPT.
            </p>
          </div>
          <Link to="/assistant">
            <Button variant="outline" className="border-white/20 text-gray-200 hover:bg-white/10">
              Back to projects
            </Button>
          </Link>
        </header>

        {projectQuery.isLoading ? (
          <div className="flex items-center justify-center py-20 text-gray-300">
            <Loader2 className="h-6 w-6 animate-spin" />
            <span className="ml-3">Loading project…</span>
          </div>
        ) : projectId && !projectQuery.data ? (
          <div className="rounded-3xl border border-white/10 bg-white/5 p-6 text-center text-gray-300">
            <p>Project not found.</p>
            <Link to="/assistant">
              <Button className="mt-4">Return to dashboard</Button>
            </Link>
          </div>
        ) : (
          <PRDStepIdea
            idea={idea}
            setIdea={setIdea}
            questions={questions}
            onGenerateQuestions={handleGenerateQuestions}
            isGeneratingQuestions={questionsMutation.isPending}
            onGeneratePackage={handleGeneratePackage}
            isGeneratingPackage={packageMutation.isPending || updateProject.isPending}
            contextPackage={contextPackage}
          />
        )}

      </div>
    </AppLayout>
  );
}
