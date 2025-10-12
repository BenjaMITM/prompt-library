import { useState } from 'react';
import { Link } from 'react-router-dom';
import { AppLayout } from '../components/layout/AppLayout';
import { Button } from '../components/ui/Button';
import { Input } from '../components/ui/Input';
import { Textarea } from '../components/ui/Textarea';
import { useAssistantProjects, useCreateAssistantProject } from '../hooks/useAssistantProjects';
import type { AssistantProject } from '../api/projects';
import type { CLITaskResponse } from '../types';
import { Loader2, Plus } from 'lucide-react';

export function AssistantOverview() {
  const projectsQuery = useAssistantProjects();
  const createProject = useCreateAssistantProject();
  const [showCreate, setShowCreate] = useState(false);
  const [name, setName] = useState('');
  const [idea, setIdea] = useState('');

  const handleCreate = async () => {
    if (!name.trim()) return;
    await createProject.mutateAsync({ name: name.trim(), idea });
    setShowCreate(false);
    setName('');
    setIdea('');
  };

  return (
    <AppLayout>
      <div className="space-y-10">
        <header className="flex flex-col gap-4 md:flex-row md:items-center md:justify-between">
          <div className="space-y-2">
            <p className="text-sm uppercase tracking-[0.2em] text-purple-300">Project Assistant</p>
            <h1 className="text-4xl font-bold bg-gradient-to-r from-purple-400 via-fuchsia-400 to-cyan-400 bg-clip-text text-transparent">
              Build with AI, step by step
            </h1>
            <p className="text-gray-300 max-w-3xl">
              Start a new project or jump back into one you’ve been shaping with the assistant. Each project guides you from idea to architecture to a polished PRD.
            </p>
          </div>
          <Button
            onClick={() => setShowCreate(true)}
            className="flex items-center gap-2 bg-gradient-to-r from-purple-600 to-fuchsia-600 text-white hover:from-purple-500 hover:to-fuchsia-500"
          >
            <Plus className="h-4 w-4" />
            New Project
          </Button>
        </header>

        {showCreate && (
          <div className="rounded-3xl border border-white/10 bg-white/5 p-6 space-y-4">
            <div className="flex items-center justify-between">
              <h2 className="text-lg font-semibold text-white">Create a new project</h2>
              <button
                className="text-sm text-gray-300 hover:text-white"
                onClick={() => setShowCreate(false)}
              >
                Cancel
              </button>
            </div>
            <Input
              label="Project name"
              value={name}
              onChange={(event) => setName(event.target.value)}
              placeholder="Recipe App MVP"
              required
            />
            <Textarea
              label="Quick idea (optional)"
              value={idea}
              onChange={(event) => setIdea(event.target.value)}
              placeholder="A family recipe app with sharing and auto shopping lists."
            />
            <Button
              onClick={handleCreate}
              disabled={createProject.isPending || !name.trim()}
              className="bg-gradient-to-r from-purple-600 to-fuchsia-600 text-white hover:from-purple-500 hover:to-fuchsia-500"
            >
              {createProject.isPending ? 'Creating…' : 'Create project'}
            </Button>
          </div>
        )}

        {projectsQuery.isLoading ? (
          <div className="flex items-center justify-center py-24 text-gray-300">
            <Loader2 className="h-6 w-6 animate-spin" />
            <span className="ml-3">Loading your projects…</span>
          </div>
        ) : projectsQuery.data && projectsQuery.data.length > 0 ? (
          <div className="grid gap-6 md:grid-cols-2 xl:grid-cols-3">
            {projectsQuery.data.map((project) => (
              <ProjectCard key={project.id} project={project} />
            ))}
          </div>
        ) : (
          <div className="rounded-3xl border border-dashed border-white/20 bg-white/5 p-10 text-center text-gray-300">
            <p>No assistant projects yet. Create one to get started!</p>
          </div>
        )}
      </div>
    </AppLayout>
  );
}

function ProjectCard({ project }: { project: AssistantProject }) {
  const contextReady = Boolean(project.context_package);
  const blueprintReady = Boolean(project.architecture_overview);
  const tasksPlan = project.tasks_plan as CLITaskResponse | null;
  const tasksReady = Boolean(tasksPlan?.tasks?.length);

  const stages = [
    {
      title: 'Context Builder',
      description: 'Clarify the idea and generate context files.',
      status: contextReady ? 'Ready' : 'Start here',
      href: `/assistant/${project.id}/context`,
      accent: 'from-purple-500 to-fuchsia-500',
    },
    {
      title: 'Architecture & Tasks',
      description: 'Outline architecture and copy-ready CLI tasks.',
      status: blueprintReady ? (tasksReady ? 'Ready' : 'Blueprint ready') : 'Not ready yet',
      href: `/assistant/${project.id}/architecture`,
      accent: 'from-blue-500 to-cyan-500',
    },
    {
      title: 'PRD Generator',
      description: 'Generate, refine, and export your PRD.',
      status: project.status === 'complete' ? 'Complete' : project.status === 'review' ? 'Ready for review' : 'Open',
      href: `/assistant/${project.id}/prd-generator`,
      accent: 'from-emerald-500 to-lime-500',
    },
  ];

  return (
    <article className="rounded-3xl border border-white/10 bg-white/5 p-6 space-y-5">
      <div className="space-y-2">
        <h2 className="text-xl font-semibold text-white">{project.name}</h2>
        <p className="text-sm text-gray-300 line-clamp-3">{project.idea || 'No idea recorded yet.'}</p>
        <span className="text-xs uppercase tracking-wide text-gray-400">Status: {project.status}</span>
      </div>

      <div className="space-y-4">
        {stages.map((stage) => (
          <div key={stage.title} className="rounded-2xl border border-white/10 bg-slate-950/60 p-4 space-y-2">
            <div className="flex items-center justify-between">
              <h3 className="text-md font-semibold text-white">{stage.title}</h3>
              <span className="text-xs uppercase tracking-wide text-gray-400">{stage.status}</span>
            </div>
            <p className="text-xs text-gray-300 leading-relaxed">{stage.description}</p>
            <Link to={stage.href}>
              <Button className={`bg-gradient-to-r ${stage.accent} text-white hover:opacity-90 w-full`}>Open</Button>
            </Link>
          </div>
        ))}
      </div>
    </article>
  );
}
