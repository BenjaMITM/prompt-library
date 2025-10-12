import { useParams, Link } from 'react-router-dom';
import { AppLayout } from '../components/layout/AppLayout';
import { PRDGeneratorWizard } from '../components/prd/PRDGeneratorWizard';
import { Button } from '../components/ui/Button';

export function PRDGenerator() {
  const { projectId } = useParams<{ projectId: string }>();

  return (
    <AppLayout>
      <div className="space-y-6">
        <header className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
          <div className="space-y-2 text-center sm:text-left">
            <p className="text-sm uppercase tracking-[0.2em] text-purple-300">Project Assistant</p>
            <h1 className="text-4xl font-bold bg-gradient-to-r from-purple-300 to-fuchsia-300 bg-clip-text text-transparent">
              Product Requirements Generator
            </h1>
            <p className="text-gray-300 max-w-2xl mx-auto sm:mx-0">
              Use your context and architecture decisions to draft a complete PRD. Generate, refine with Nova, and export in minutes.
            </p>
          </div>
          <Link to="/assistant">
            <Button variant="outline" className="border-white/20 text-gray-200 hover:bg-white/10">
              Back to projects
            </Button>
          </Link>
        </header>

        <PRDGeneratorWizard projectId={projectId} />
      </div>
    </AppLayout>
  );
}
