import { createClient } from '@supabase/supabase-js';

const supabaseUrl =
  process.env.SUPABASE_URL ||
  process.env.NEXT_PUBLIC_SUPABASE_URL ||
  process.env.VITE_SUPABASE_URL ||
  '';

const supabaseServiceKey =
  process.env.SUPABASE_SERVICE_KEY ||
  process.env.SUPABASE_SERVICE_ROLE_KEY ||
  '';

const supabaseAnonKey =
  process.env.SUPABASE_ANON_KEY ||
  process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY ||
  process.env.VITE_SUPABASE_ANON_KEY ||
  '';

export default async function handler(req, res) {
  if (!supabaseUrl || (!supabaseServiceKey && !supabaseAnonKey)) {
    console.error('Assistant projects endpoint misconfigured');
    return res.status(500).json({ error: 'Supabase configuration missing' });
  }

  const authHeader = req.headers.authorization;
  if (!authHeader) {
    return res.status(401).json({ error: 'Unauthorized' });
  }

  const token = authHeader.replace('Bearer ', '').trim();
  const { client: supabase, isServiceRole } = createSupabaseClient(token);

  if (!supabase) {
    return res.status(500).json({ error: 'Unable to initialize Supabase client' });
  }

  const { data: userData, error: authError } = isServiceRole
    ? await supabase.auth.getUser(token)
    : await supabase.auth.getUser();

  if (authError || !userData?.user) {
    return res.status(401).json({ error: 'Unauthorized' });
  }

  const user = userData.user;

  if (req.method === 'GET') {
    return handleGet(req, res, supabase, user.id);
  }

  if (req.method === 'POST') {
    return handlePost(req, res, supabase, user.id);
  }

  if (req.method === 'PATCH') {
    return handlePatch(req, res, supabase, user.id);
  }

  return res.status(405).json({ error: 'Method not allowed' });
}

async function handleGet(req, res, supabase, userId) {
  const projectId = req.query.id;

  if (projectId) {
    const { data, error } = await supabase
      .from('assistant_projects')
      .select('*')
      .eq('id', projectId)
      .eq('user_id', userId)
      .single();

    if (error) {
      console.error('Failed to fetch assistant project', error);
      return res.status(500).json({ error: 'Failed to fetch project' });
    }

    return res.status(200).json(data);
  }

  const { data, error } = await supabase
    .from('assistant_projects')
    .select('*')
    .eq('user_id', userId)
    .order('created_at', { ascending: false });

  if (error) {
    console.error('Failed to fetch assistant projects', error);
    return res.status(500).json({ error: 'Failed to fetch projects' });
  }

  return res.status(200).json(data);
}

async function handlePost(req, res, supabase, userId) {
  const { name, idea } = req.body || {};

  if (!name || typeof name !== 'string' || name.trim().length === 0) {
    return res.status(400).json({ error: 'Project name is required' });
  }

  const { data, error } = await supabase
    .from('assistant_projects')
    .insert({
      user_id: userId,
      name: name.trim(),
      idea: typeof idea === 'string' ? idea.trim() : null,
    })
    .select('*')
    .single();

  if (error) {
    console.error('Failed to create assistant project', error);
    return res.status(500).json({ error: 'Failed to create project' });
  }

  return res.status(201).json(data);
}

async function handlePatch(req, res, supabase, userId) {
  const { id, ...updates } = req.body || {};

  if (!id) {
    return res.status(400).json({ error: 'Project id is required' });
  }

  const { data: existing, error: existingError } = await supabase
    .from('assistant_projects')
    .select('id')
    .eq('id', id)
    .eq('user_id', userId)
    .maybeSingle();

  if (existingError) {
    console.error('Failed to check project ownership', existingError);
    return res.status(500).json({ error: 'Failed to update project' });
  }

  if (!existing) {
    return res.status(404).json({ error: 'Project not found' });
  }

  const { data, error } = await supabase
    .from('assistant_projects')
    .update(updates)
    .eq('id', id)
    .select('*')
    .single();

  if (error) {
    console.error('Failed to update assistant project', error);
    return res.status(500).json({ error: 'Failed to update project' });
  }

  return res.status(200).json(data);
}

function createSupabaseClient(token) {
  const isServiceRole = Boolean(supabaseServiceKey);

  if (isServiceRole) {
    return {
      client: createClient(supabaseUrl, supabaseServiceKey),
      isServiceRole: true,
    };
  }

  if (!supabaseAnonKey) {
    return { client: null, isServiceRole: false };
  }

  return {
    client: createClient(supabaseUrl, supabaseAnonKey, {
      global: {
        headers: {
          Authorization: `Bearer ${token}`,
        },
      },
      auth: { persistSession: false },
    }),
    isServiceRole: false,
  };
}
