import { authenticateRequest, internalError, prepareRequest, type ApiRequest, type ApiResponse } from '../../../../server/nexora-api';

export default async function handler(req: ApiRequest, res: ApiResponse) {
  if (!prepareRequest(req, res)) return;
  const auth = await authenticateRequest(req, res);
  if (!auth) return;

  const projectId = req.query?.id;
  if (typeof projectId !== 'string' || !/^[0-9a-f]{8}-[0-9a-f]{4}-[1-8][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i.test(projectId)) {
    return res.status(400).json({
      ok: false,
      error: { code: 'INVALID_PROJECT_ID', message: 'A valid project UUID is required.' }
    });
  }

  try {
    const { data, error } = await auth.client
      .from('nexora_tasks')
      .select('id, project_id, title, description, status, priority, due_date, created_at, updated_at')
      .eq('project_id', projectId)
      .order('created_at', { ascending: false })
      .limit(200);

    if (error) return internalError(res);
    return res.status(200).json({ ok: true, data: data ?? [], count: data?.length ?? 0 });
  } catch {
    return internalError(res);
  }
}
