// =====================================================================
// supabase/functions/publish/index.js · the only door into the "published" bucket
// Called from the app by: publish() in src/data/dataLayer.js
// =====================================================================
//
// HOW TO ADD THIS FUNCTION IN SUPABASE (dashboard only, no CLI needed)
// ---------------------------------------------------------------------
// 1. Run all migrations first (this function calls check_publish and publish_submission).
// 2. Edge Functions → Deploy a new function → Via Editor.
//    Name this exactly:  publish   (the app calls this by this name)
// 3. Delete the example code, paste this WHOLE file in, click Deploy.
//    This is plain JavaScript, so this runs as-is even if the editor's file is called index.ts.
// 4. Leave "Verify JWT" on (function settings): only logged-in people may call this.
// 5. No secrets to add: SUPABASE_URL, SUPABASE_ANON_KEY and SUPABASE_SERVICE_ROLE_KEY are
//    given to every function automatically. The service role key stays inside Supabase.
// 6. To change this later: edit this file in the repo first, then paste this into the
//    function's Code tab and deploy again. The repo file is the master copy.
//
// Testing: log in as a Publisher (seed account), open an approved submission and click
// Publish. If this fails, open Edge Functions → publish → Logs to see the error.
// =====================================================================

import { createClient } from 'npm:@supabase/supabase-js@2';

// lets the browser (your Next.js app) call this function
const cors = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type',
  'Access-Control-Allow-Methods': 'POST, OPTIONS',
};

// send a JSON answer back to the app
function json(body, status = 200) {
  return new Response(JSON.stringify(body), { status, headers: { ...cors, 'Content-Type': 'application/json' } });
}

Deno.serve(async (req) => {
  if (req.method === 'OPTIONS') return new Response('ok', { headers: cors });
  try {
    const url = Deno.env.get('SUPABASE_URL');
    // as the person: every permission check happens in the database
    const asUser = createClient(url, Deno.env.get('SUPABASE_ANON_KEY'), {
      global: { headers: { Authorization: req.headers.get('Authorization') ?? '' } },
    });
    // as the service role: only used to copy and clean up files
    const admin = createClient(url, Deno.env.get('SUPABASE_SERVICE_ROLE_KEY'));

    const { submission_id, viewing_tag, department_ids = null, final_name = null } = await req.json();
    if (!submission_id || !viewing_tag) return json({ error: 'submission_id and viewing_tag are required' }, 400);

    // 1. permission + status check (raises a readable error if not allowed)
    const { data: check, error: checkError } = await asUser.rpc('check_publish', { p_submission_id: submission_id });
    if (checkError) return json({ error: checkError.message }, 403);

    // 2. copy drafts → published, under <firm_id>/<submission_id>/<random><extension>
    const ext = (check.file_name?.match(/\.[A-Za-z0-9]+$/)?.[0] ?? '').toLowerCase();
    const target = `${check.target_folder}${crypto.randomUUID()}${ext}`;
    const { error: copyError } = await admin.storage.from('drafts')
      .copy(check.storage_path, target, { destinationBucket: 'published' });
    if (copyError) return json({ error: `Could not copy the file: ${copyError.message}` }, 500);

    // 3. the database transaction: version, supersede, tags, What's New, notifications, audit
    const { data, error } = await asUser.rpc('publish_submission', {
      p_submission_id: submission_id,
      p_viewing_tag: viewing_tag,
      p_department_ids: department_ids,
      p_final_name: final_name,
      p_published_path: target,
    });
    if (error) {
      await admin.storage.from('published').remove([target]);   // undo step 2
      return json({ error: error.message }, 400);
    }
    return json(data);
  } catch (e) {
    return json({ error: e instanceof Error ? e.message : String(e) }, 500);
  }
});