import { createClient } from 'https://esm.sh/@supabase/supabase-js@2';

const json = (body: unknown, status = 200, origin = '') => new Response(JSON.stringify(body), {
  status,
  headers: { 'Content-Type': 'application/json', 'Access-Control-Allow-Origin': origin, 'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type', 'Access-Control-Allow-Methods': 'POST, OPTIONS', 'Vary': 'Origin' },
});

Deno.serve(async (request) => {
  const origin = request.headers.get('Origin') ?? '';
  const allowList = (Deno.env.get('APP_ALLOWED_ORIGINS') ?? '').split(',').map((v) => v.trim()).filter(Boolean);
  if (origin && (!allowList.length || !allowList.includes(origin))) return json({ error: 'Origin is not allowed. Configure APP_ALLOWED_ORIGINS for this deployment.' }, 403, allowList[0] || 'null');
  const responseOrigin = (origin && allowList.includes(origin)) ? origin : (allowList[0] || 'null');
  if (request.method === 'OPTIONS') return new Response('ok', { headers: { 'Access-Control-Allow-Origin': responseOrigin, 'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type', 'Access-Control-Allow-Methods': 'POST, OPTIONS', 'Vary': 'Origin' } });
  if (request.method !== 'POST') return json({ error: 'Method not allowed.' }, 405, responseOrigin);

  const url = Deno.env.get('SUPABASE_URL');
  const anon = Deno.env.get('SUPABASE_ANON_KEY');
  const serviceKey = Deno.env.get('SUPABASE_SERVICE_ROLE_KEY');
  if (!url || !anon || !serviceKey) return json({ error: 'Admin service is not configured.' }, 503, responseOrigin);
  const authHeader = request.headers.get('Authorization');
  if (!authHeader) return json({ error: 'Authentication required.' }, 401, responseOrigin);

  const userClient = createClient(url, anon, { global: { headers: { Authorization: authHeader } }, auth: { persistSession: false, autoRefreshToken: false } });
  const { data: auth, error: authError } = await userClient.auth.getUser();
  if (authError || !auth.user) return json({ error: 'Invalid session.' }, 401, responseOrigin);

  const service = createClient(url, serviceKey, { auth: { persistSession: false, autoRefreshToken: false } });
  const { data: adminProfile, error: profileError } = await service.from('profiles').select('role').eq('id', auth.user.id).maybeSingle();
  if (profileError || adminProfile?.role !== 'admin') return json({ error: 'Administrator access required.' }, 403, responseOrigin);

  let body: { userId?: unknown; action?: unknown };
  try { body = await request.json(); } catch { return json({ error: 'Invalid JSON.' }, 400, responseOrigin); }
  const userId = typeof body.userId === 'string' ? body.userId : '';
  const action = body.action;
  if (!/^[0-9a-f-]{36}$/i.test(userId) || !['suspend', 'restore'].includes(String(action))) return json({ error: 'Invalid target or action.' }, 400, responseOrigin);
  if (userId === auth.user.id) return json({ error: 'You cannot suspend your own administrator account.' }, 400, responseOrigin);

  const ban_duration = action === 'suspend' ? '876000h' : 'none';
  const { error: updateError } = await service.auth.admin.updateUserById(userId, { ban_duration });
  if (updateError) return json({ error: 'Authentication provider could not update this account.' }, 502, responseOrigin);

  const { error: dbError } = await service.from('profiles').update({ account_suspended: action === 'suspend' }).eq('id', userId);
  if (dbError) return json({ error: 'Account access changed, but the profile status could not be updated. Check the audit log.' }, 500, responseOrigin);
  await service.from('audit_logs').insert({ actor_id: auth.user.id, action: action === 'suspend' ? 'suspend_user' : 'restore_user', target_type: 'profile', target_id: userId, details: {} });
  return json({ success: true, action, userId }, 200, responseOrigin);
});
