import { authenticateRequest, internalError, prepareRequest, type ApiRequest, type ApiResponse } from '../../server/nexora-api';

export default async function handler(req: ApiRequest, res: ApiResponse) {
  if (!prepareRequest(req, res)) return;
  const auth = await authenticateRequest(req, res);
  if (!auth) return;

  try {
    const { data, error } = await auth.client
      .from('nexora_projects')
      .select('id, name, description, status, color, github_repo_full_name, github_repo_url, github_default_branch, team_id, created_at, updated_at')
      .order('created_at', { ascending: false })
      .limit(100);

    if (error) return internalError(res);
    return res.status(200).json({ ok: true, data: data ?? [], count: data?.length ?? 0 });
  } catch {
    return internalError(res);
  }
}
