import { authenticateRequest, internalError, prepareRequest, type ApiRequest, type ApiResponse } from '../../../server/nexora-api';

export default async function handler(req: ApiRequest, res: ApiResponse) {
  if (!prepareRequest(req, res)) return;
  const auth = await authenticateRequest(req, res);
  if (!auth) return;

  try {
    const [{ data: profile, error: profileError }, { data: entitlement, error: entitlementError }] = await Promise.all([
      auth.client.from('nexora_profiles').select('display_name, avatar_url, bio, updated_at').eq('user_id', auth.user.id).maybeSingle(),
      auth.client.from('nexora_user_entitlements').select('tier, updated_at').eq('user_id', auth.user.id).maybeSingle()
    ]);
    if (profileError || entitlementError) return internalError(res);

    return res.status(200).json({
      ok: true,
      data: {
        user: { id: auth.user.id, email: auth.user.email, created_at: auth.user.created_at },
        profile,
        entitlement: entitlement ?? { tier: 'free' }
      }
    });
  } catch {
    return internalError(res);
  }
}
