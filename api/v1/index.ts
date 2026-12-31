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
  res.setHeader('Access-Control-Allow-Headers', 'Content-Type');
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
    description: 'Public read-only API for Nexora service information.',
    endpoints: [
      { method: 'GET', path: '/api/v1', description: 'API overview and endpoint directory.' },
      { method: 'GET', path: '/api/v1/status', description: 'Service health and version.' }
    ],
    documentation: 'https://nexora-kunzmisses-projects.vercel.app/api/v1'
  });
}
