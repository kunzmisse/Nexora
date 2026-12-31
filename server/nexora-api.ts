import { createClient } from '@supabase/supabase-js';

export type ApiRequest = {
  method?: string;
  headers: Record<string, string | string[] | undefined>;
  query?: Record<string, string | string[] | undefined>;
};

export type ApiResponse = {
  setHeader: (name: string, value: string) => void;
  status: (code: number) => ApiResponse;
  json: (body: unknown) => void;
  end: () => void;
};

export function prepareRequest(req: ApiRequest, res: ApiResponse, methods = 'GET, OPTIONS'): boolean {
  res.setHeader('Access-Control-Allow-Origin', '*');
  res.setHeader('Access-Control-Allow-Methods', methods);
  res.setHeader('Access-Control-Allow-Headers', 'Authorization, Content-Type');
  res.setHeader('Vary', 'Origin');
  res.setHeader('Cache-Control', 'no-store');

  if (req.method === 'OPTIONS') {
    res.status(204).end();
    return false;
  }
  if (req.method !== 'GET') {
    res.setHeader('Allow', methods);
    res.status(405).json({
      ok: false,
      error: { code: 'METHOD_NOT_ALLOWED', message: 'This endpoint only supports GET.' }
    });
    return false;
  }
  return true;
}

export async function authenticateRequest(req: ApiRequest, res: ApiResponse) {
  const rawAuthorization = req.headers.authorization;
  const authorization = Array.isArray(rawAuthorization) ? rawAuthorization[0] : rawAuthorization;
  const token = authorization?.match(/^Bearer\s+(.+)$/i)?.[1]?.trim();

  if (!token) {
    res.status(401).json({
      ok: false,
      error: { code: 'AUTH_REQUIRED', message: 'Provide a valid Supabase access token in the Authorization: Bearer header.' }
    });
    return null;
  }

  const runtime = globalThis as typeof globalThis & { process?: { env?: Record<string, string | undefined> } };
  const url = runtime.process?.env?.VITE_SUPABASE_URL;
  const key = runtime.process?.env?.VITE_SUPABASE_PUBLISHABLE_KEY;
  if (!url || !key) {
    res.status(503).json({
      ok: false,
      error: { code: 'API_NOT_CONFIGURED', message: 'Nexora API authentication is not configured.' }
    });
    return null;
  }

  const client = createClient(url, key, {
    auth: { persistSession: false, autoRefreshToken: false, detectSessionInUrl: false },
    global: { headers: { Authorization: `Bearer ${token}` } }
  });

  const { data, error } = await client.auth.getUser(token);
  if (error || !data.user) {
    res.status(401).json({
      ok: false,
      error: { code: 'INVALID_TOKEN', message: 'The access token is invalid or expired.' }
    });
    return null;
  }

  return { client, user: data.user };
}

export function internalError(res: ApiResponse) {
  return res.status(500).json({
    ok: false,
    error: { code: 'INTERNAL_ERROR', message: 'The request could not be completed.' }
  });
}
