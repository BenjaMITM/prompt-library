-- Assistant Projects
CREATE EXTENSION IF NOT EXISTS "uuid-ossp";

CREATE TABLE IF NOT EXISTS assistant_projects (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  user_id UUID REFERENCES auth.users(id) ON DELETE CASCADE NOT NULL,
  name TEXT NOT NULL,
  idea TEXT,
  status TEXT DEFAULT 'context' CHECK (status IN ('context', 'planning', 'build', 'review', 'complete')),
  context_summary TEXT,
  context_package JSONB,
  architecture_overview JSONB,
  tasks_plan JSONB,
  prd_document_id UUID REFERENCES prd_documents(id) ON DELETE SET NULL,
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_assistant_projects_user_id ON assistant_projects(user_id);
CREATE INDEX IF NOT EXISTS idx_assistant_projects_status ON assistant_projects(status);

ALTER TABLE assistant_projects ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS "Users view their assistant projects" ON assistant_projects;
CREATE POLICY "Users view their assistant projects"
  ON assistant_projects FOR SELECT
  USING (auth.uid() = user_id);

DROP POLICY IF EXISTS "Users insert their assistant projects" ON assistant_projects;
CREATE POLICY "Users insert their assistant projects"
  ON assistant_projects FOR INSERT
  WITH CHECK (auth.uid() = user_id);

DROP POLICY IF EXISTS "Users update their assistant projects" ON assistant_projects;
CREATE POLICY "Users update their assistant projects"
  ON assistant_projects FOR UPDATE
  USING (auth.uid() = user_id);

DROP POLICY IF EXISTS "Users delete their assistant projects" ON assistant_projects;
CREATE POLICY "Users delete their assistant projects"
  ON assistant_projects FOR DELETE
  USING (auth.uid() = user_id);

CREATE OR REPLACE FUNCTION update_assistant_projects_updated_at()
RETURNS TRIGGER AS $$
BEGIN
  NEW.updated_at = NOW();
  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

DROP TRIGGER IF EXISTS update_assistant_projects_timestamp ON assistant_projects;
CREATE TRIGGER update_assistant_projects_timestamp
  BEFORE UPDATE ON assistant_projects
  FOR EACH ROW EXECUTE FUNCTION update_assistant_projects_updated_at();
