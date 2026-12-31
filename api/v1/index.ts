type ApiRequest = { method?: string };
type ApiResponse = {
  setHeader: (name: string, value: string) => void;
  status: (code: number) => ApiResponse;
  json: (body: unknown) => void;
  end: () => void;
};

export default function handler(req: ApiRequest, res: ApiResponse) {
  res.setHeader('Access-Control-Allow-Origin', '*');
  res.setHeader('Access-Control-Allow-Methods', 'GET, OPTIONS');
  res.setHeader('Access-Control-Allow-Headers', 'Content-Type, Authorization');
  res.setHeader('Cache-Control', 'no-store');

  if (req.method === 'OPTIONS') return res.status(204).end();
  if (req.method !== 'GET') {
    res.setHeader('Allow', 'GET, OPTIONS');
    return res.status(405).json({
      ok: false,
      error: { code: 'METHOD_NOT_ALLOWED', message: 'Use GET for this endpoint.' }
    });
  }

  return res.status(200).json({
    ok: true,
    name: 'Nexora API',
    version: 'v1',
    description: 'Authenticated, user-scoped access to Nexora workspace data.',
    authentication: 'Bearer Supabase access token',
    endpoints: [
      { method: 'GET', path: '/api/v1', authentication: 'none', description: 'API overview.' },
      { method: 'GET', path: '/api/v1/status', authentication: 'none', description: 'Service status.' },
      { method: 'GET', path: '/api/v1/me', authentication: 'required', description: 'Current user, profile and plan.' },
      { method: 'GET', path: '/api/v1/projects', authentication: 'required', description: 'Projects the current user may access.' },
      { method: 'GET', path: '/api/v1/projects/{id}/tasks', authentication: 'required', description: 'Tasks for an accessible project.' },
      { method: 'GET', path: '/api/v1/notes', authentication: 'required', description: 'Notes visible to the current user.' }
    ],
    documentation: 'https://github.com/kunzmisse/Nexora/blob/main/docs/nexora-api-v1.md'
  });
}
