// =====================================================================
// supabase/functions/smart-publish/index.js · Smart Publish (AI, optional)
// Called from the app by: suggestMetadata() in src/data/dataLayer.js
// =====================================================================
//
// HOW TO ADD THIS FUNCTION IN SUPABASE (dashboard only, no CLI needed)
// ---------------------------------------------------------------------
// 1. Get a Google Gemini API key at https://aistudio.google.com → "Get API key".
// 2. Supabase dashboard → Edge Functions → Secrets → add:
//      GEMINI_API_KEY = <your key>
//      GEMINI_MODEL   = gemini-2.5-flash-lite      (optional, this is the default)
//    The key lives only here. Never put this in .env.local, Vercel or GitHub.
//    SUPABASE_URL and SUPABASE_ANON_KEY are given to every function automatically.
// 3. Edge Functions → Deploy a new function → Via Editor.
//    Name it exactly:  smart-publish   (the app calls this by this name)
// 4. Delete the example code, paste this WHOLE file in, click Deploy.
//    This is plain JavaScript, so this runs as-is even if the editor's file is called index.ts.
// 5. Leave "Verify JWT" on (function settings): only logged-in people may call this.
// 6. To change this later: edit this file in the repo first, then paste this into the
//    function's Code tab and deploy again. The repo file is the master copy.
//
// Testing: log in on the app, open Submit, attach a PDF and click Smart Publish.
// If this fails, open Edge Functions → smart-publish → Logs to see the error.
// =====================================================================

import { createClient } from 'npm:@supabase/supabase-js@2';
import { encodeBase64 } from 'jsr:@std/encoding@1/base64';

const MODEL = Deno.env.get('GEMINI_MODEL') ?? 'gemini-2.5-flash-lite';
const GEMINI_KEY = Deno.env.get('GEMINI_API_KEY');
const LOW_CONFIDENCE = 0.6;                
const MAX_BYTES = 15 * 1024 * 1024;               
const READABLE = ['application/pdf', 'text/plain', 'text/csv', 'text/markdown', 'text/html',
                  'image/png', 'image/jpeg', 'image/webp'];
const TAGS = ['all_staff', 'managers_partners', 'partners_only'];

// lets the browser (Relay Web App) call this function
const cors = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type',
  'Access-Control-Allow-Methods': 'POST, OPTIONS',
};

// send a JSON answer back to the app
function json(body, status = 200) {
  return new Response(JSON.stringify(body), { status, headers: { ...cors, 'Content-Type': 'application/json' } });
}

// work out the file type from the name when storage doesn't say
const TYPES_BY_EXTENSION = {
  pdf: 'application/pdf', txt: 'text/plain', csv: 'text/csv', md: 'text/markdown', html: 'text/html',
  png: 'image/png', jpg: 'image/jpeg', jpeg: 'image/jpeg', webp: 'image/webp',
};
function guessType(name = '') {
  const extension = name.split('.').pop()?.toLowerCase() ?? '';
  return TYPES_BY_EXTENSION[extension] ?? 'application/octet-stream';
}

// one field in Google Gemini's answer looks like { value, confidence }
function field(type) {
  return {
    type: 'OBJECT',
    properties: { value: { type, nullable: true }, confidence: { type: 'NUMBER' } },
    required: ['value', 'confidence'],
  };
}

Deno.serve(async (req) => {
  if (req.method === 'OPTIONS') return new Response('ok', { headers: cors });
  try {
    if (!GEMINI_KEY) return json({ error: 'Smart Publish is not set up: add the GEMINI_API_KEY secret' }, 500);

    // act as the signed-in person, so RLS decides what this function may read
    const supabase = createClient(Deno.env.get('SUPABASE_URL'), Deno.env.get('SUPABASE_ANON_KEY'), {
      global: { headers: { Authorization: req.headers.get('Authorization') ?? '' } },
    });
    const { data: me, error: meError } = await supabase.rpc('get_my_session');
    if (meError || !me) return json({ error: 'Log in first' }, 401);
    if (!me.firm.ai_enabled) return json({ error: 'Smart Publish is turned off for this firm' }, 403);

    const { storage_path, file_name = '', description = '' } = await req.json();

    // the firm's own options: the only answers we will accept
    const [departments, rules, folders] = await Promise.all([
      supabase.from('departments').select('id, code, name').then((r) => r.data ?? []),
      supabase.from('publishing_rules').select('category, default_viewing_tag').then((r) => r.data ?? []),
      supabase.from('folders').select('id, department_id, name').then((r) => r.data ?? []),
    ]);

    // read the file itself when Google Gemini can (PDF, text, images); otherwise use the name + description only
    let filePart = null;
    if (storage_path) {
      const { data: blob, error } = await supabase.storage.from('drafts').download(storage_path);
      if (error || !blob) return json({ error: 'Could not read that draft file' }, 400);
      const type = blob.type && blob.type !== 'application/octet-stream' ? blob.type : guessType(file_name);
      if (READABLE.includes(type) && blob.size <= MAX_BYTES) {
        const bytes = new Uint8Array(await blob.arrayBuffer());
        filePart = { inlineData: { mimeType: type, data: encodeBase64(bytes) } };
      }
    }

    // the instructions sent to Google Gemini
    const folderList = departments.map((d) => {
      const names = folders.filter((f) => f.department_id === d.id).map((f) => f.name).join(', ');
      return `${d.code}: ${names}`;
    }).join(' | ');
    const prompt = [
      'You help staff at an accounting firm file an internal document. Suggest the metadata.',
      `Departments (answer with the code): ${departments.map((d) => `${d.code} = ${d.name}`).join('; ')}`,
      `Categories (answer with one exactly): ${rules.map((r) => r.category).join('; ')}`,
      `Folders by department code: ${folderList}`,
      'period = the year (2027) or year-month (2027-01) the document applies from.',
      'title = a short plain name such as "Employee Handbook" (no version, no date).',
      'description = one sentence for search results.',
      'suggested_viewing_tag = all_staff, managers_partners or partners_only, by how sensitive the content is.',
      'confidence = 0 to 1 for each field. Use null and a low confidence when you cannot tell.',
      `File name: ${file_name || '(none)'}`,
      `What the submitter wrote: ${description || '(nothing)'}`,
      filePart ? 'The document itself is attached.' : 'The document content is NOT available; judge from the name and description only.',
    ].join('\n');

    const res = await fetch(`https://generativelanguage.googleapis.com/v1beta/models/${MODEL}:generateContent`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', 'x-goog-api-key': GEMINI_KEY },
      body: JSON.stringify({
        contents: [{ role: 'user', parts: filePart ? [{ text: prompt }, filePart] : [{ text: prompt }] }],
        generationConfig: {
          temperature: 0.1,
          responseMimeType: 'application/json',
          responseSchema: {
            type: 'OBJECT',
            properties: {
              title: field('STRING'), department_code: field('STRING'), category: field('STRING'),
              folder_name: field('STRING'), description: field('STRING'), period: field('STRING'),
              suggested_viewing_tag: field('STRING'),
            },
            required: ['title', 'department_code', 'category', 'folder_name', 'description', 'period', 'suggested_viewing_tag'],
          },
        },
      }),
    });
    if (!res.ok) return json({ error: `The AI service answered ${res.status}. Fill the form by hand.` }, 502);
    const answer = await res.json();
    const ai = JSON.parse(answer.candidates?.[0]?.content?.parts?.[0]?.text ?? '{}');

    // code checks every result: anything that isn't one of the firm's real options is dropped without the file, never claim confident
    const cap = filePart ? 1 : 0.5;               
    function out(value, confidence, ok) {
      const c = ok ? Math.max(0, Math.min(cap, Number(confidence) || 0)) : 0;
      return { value: ok ? value : null, confidence: c, low: c < LOW_CONFIDENCE };
    }
    const lower = (x) => String(x ?? '').toLowerCase();
    const dept = departments.find((d) => lower(d.code) === lower(ai.department_code?.value));
    const rule = rules.find((r) => lower(r.category) === lower(ai.category?.value));
    const folder = folders.find((f) => f.department_id === dept?.id && lower(f.name) === lower(ai.folder_name?.value));
    const title = String(ai.title?.value ?? '').trim().slice(0, 120);
    const desc = String(ai.description?.value ?? '').trim().slice(0, 300);
    const period = String(ai.period?.value ?? '').trim();
    const tag = String(ai.suggested_viewing_tag?.value ?? '');

    return json({
      read_content: Boolean(filePart),
      model: MODEL,
      suggestions: {
        title: out(title, ai.title?.confidence, title.length >= 2),
        department_id: out(dept?.id, ai.department_code?.confidence, Boolean(dept)),
        category: out(rule?.category, ai.category?.confidence, Boolean(rule)),
        folder_id: out(folder?.id, ai.folder_name?.confidence, Boolean(folder)),
        description: out(desc, ai.description?.confidence, desc.length >= 5),
        period: out(period, ai.period?.confidence, /^\d{4}(-\d{2})?$/.test(period)),
        suggested_viewing_tag: out(tag, ai.suggested_viewing_tag?.confidence, TAGS.includes(tag)),
      },
    });
  } catch (e) {
    return json({ error: e instanceof Error ? e.message : String(e) }, 500);
  }
});