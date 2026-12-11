// =====================================================================
// scripts/seed.mjs · creates the RISE CPA demo firm and the seven seed accounts
// Run: npm run seed (= node --env-file=.env.seed scripts/seed.mjs) or npm run seed -- --reset (wipe the demo firm and seed again)
// Uses the SERVICE ROLE key, which skips RLS: keep .env.seed off GitHub and out of the app.
// =====================================================================
import { createClient } from '@supabase/supabase-js';

const url = process.env.SUPABASE_URL;
const serviceKey = process.env.SUPABASE_SERVICE_ROLE_KEY;
const PASSWORD = process.env.SEED_PASSWORD ?? 'RelaySeedData';
const FIRM_NAME = 'Evergreen CPA';
if (!url || !serviceKey) {
  console.error('Add SUPABASE_URL and SUPABASE_SERVICE_ROLE_KEY to .env.seed');
  process.exit(1);
}
const db = createClient(url, serviceKey, { auth: { persistSession: false, autoRefreshToken: false } });
const must = ({ data, error }, what) => {
  if (error) throw new Error(`${what}: ${error.message}`);
  return data;
};

// the seed accounts (one per role and ability, plus the two extra the rules need)
const ACCOUNTS = [
  { key: 'employee_acc', email: 'employee.accounting@seed.data', name: 'Maya Chen', role: 'employee', dept: 'ACC' },
  { key: 'employee_hr', email: 'employee.hr@seed.data', name: 'Nolan Reyes', role: 'employee', dept: 'HR'  },
  { key: 'manager_acc', email: 'manager.accounting@seed.data',  name: 'Grace Okafor', role: 'manager', dept: 'ACC' },
  { key: 'lead', email: 'partner.lead@seed.data', name: 'Sebastian Jeon', role: 'partner', dept: 'ACC' },
  { key: 'second', email: 'partner.second@seed.data', name: 'Wade Lee', role: 'partner', dept: 'HR'  },
  { key: 'firm_manager', email: 'partner.firmmanager@seed.data', name: 'Antonio Silva', role: 'partner', dept: 'OPS' },
  { key: 'admin', email: 'partner.admin@seed.data', name: 'Antonio Reyes', role: 'partner', dept: 'HR', admin: true },
];
// demo values: RISE CPA's real 14 departments go here
const DEPARTMENTS = [
  ['HR', 'Human Resources'], ['ACC', 'Accounting'], ['FIN', 'Finance'], ['TAX', 'Tax'], ['AUD', 'Audit & Assurance'],
  ['ADV', 'Advisory'], ['OPS', 'Operations / Innovation'], ['IT', 'Information Technology'], ['MKT', 'Marketing'],
  ['ADM', 'Administration'], ['PAY', 'Payroll'], ['CS', 'Client Services'], ['RSK', 'Risk & Compliance'], ['TRN', 'Training'],
];
const WORKING_FOLDERS = ['Calendar', 'Budget', 'Minutes', 'Projects', 'Process Documents', 'Templates', 'Reporting'];
const PUBLISHED_FOLDER = 'Published Documents';
const RULES = [
  { category: 'Policy', approvers_needed: 2, default_viewing_tag: 'all_staff' },
  { category: 'Process Doc', approvers_needed: 1, default_viewing_tag: 'all_staff' },
  { category: 'Template', approvers_needed: 1, default_viewing_tag: 'all_staff' },
  { category: 'How-To Guide', approvers_needed: 1, default_viewing_tag: 'all_staff' },
  { category: 'Report', approvers_needed: 1, default_viewing_tag: 'managers_partners' },
  { category: 'Partner Memo', approvers_needed: 1, default_viewing_tag: 'partners_only' },
];
const ALL = DEPARTMENTS.map(([code]) => code);
// [home dept, title, category, viewing tag, department tags, versions (oldest first), period]
const DOCUMENTS = [
  ['HR', 'Employee Handbook', 'Policy', 'all_staff', ALL, ['v6', 'v7'], '2026-01'],
  ['ACC', 'Month-End Close', 'Process Doc',  'all_staff', ['ACC'], ['v2', 'v3'], '2026'],
  ['ACC', 'Fax Cover Sheet', 'Template', 'all_staff', ['ACC', 'TAX'], ['v1', 'v2'], '2026'],
  ['ACC', 'Manager Pay Bands', 'Report', 'managers_partners', ['ACC'], ['v1'], '2027'],
  ['ACC', 'Partner Draws 2027', 'Partner Memo', 'partners_only', ['ACC'], ['v1'], '2027'],
  ['HR', 'Vacation Request Process', 'Process Doc', 'all_staff', ['HR'], ['v1', 'v2'], '2026'],
  ['HR', 'Onboarding Process', 'How-To Guide', 'all_staff', ALL, ['v1'], '2026'],
];

// functions
async function findUserByEmail(email) {
  for (let page = 1; page < 50; page++) {
    const { users } = must(await db.auth.admin.listUsers({ page, perPage: 200 }), 'list users');
    const hit = users.find((u) => u.email === email);
    if (hit || users.length < 200) return hit ?? null;
  }
  return null;
}
async function ensureUser(a) {
  const { data, error } = await db.auth.admin.createUser({
    email: a.email, password: PASSWORD, email_confirm: true, user_metadata: { full_name: a.name },
  });
  if (!error) return data.user.id;
  const existing = await findUserByEmail(a.email);
  if (!existing) throw new Error(`create ${a.email}: ${error.message}`);
  must(await db.auth.admin.updateUserById(existing.id, { password: PASSWORD }), `reset password ${a.email}`);
  return existing.id;
}
async function listFiles(bucket, prefix) {
  const out = [];
  const items = must(await db.storage.from(bucket).list(prefix, { limit: 1000 }), `list ${bucket}`);
  for (const it of items) {
    if (it.id) out.push(`${prefix}/${it.name}`);
    else out.push(...(await listFiles(bucket, `${prefix}/${it.name}`)));   // a folder
  }
  return out;
}
async function resetDemo() {
  const firms = must(await db.from('firms').select('id').eq('name', FIRM_NAME), 'find firm');
  for (const f of firms) {
    for (const bucket of ['working', 'drafts', 'published']) {
      const files = await listFiles(bucket, f.id);
      if (files.length) must(await db.storage.from(bucket).remove(files), `remove ${bucket} files`);
    }
    must(await db.from('firms').delete().eq('id', f.id), 'delete firm');
  }
  for (const a of ACCOUNTS) {
    const u = await findUserByEmail(a.email);
    if (u) must(await db.auth.admin.deleteUser(u.id), `delete ${a.email}`);
  }
  console.log('Old demo firm removed.');
}

// seed
async function seed() {
  if (process.argv.includes('--reset')) await resetDemo();
  const existing = must(await db.from('firms').select('id').eq('name', FIRM_NAME), 'check firm');
  if (existing.length) {
    console.log(`"${FIRM_NAME}" already exists. Run with --reset to start again.`);
    return;
  }

  // 1. firm + people
  const firm = must(await db.from('firms').insert({ name: FIRM_NAME }).select().single(), 'firm');
  const ids = {};
  for (const a of ACCOUNTS) ids[a.key] = await ensureUser(a);
  must(await db.from('profiles').insert(ACCOUNTS.map((a) => ({
    user_id: ids[a.key], firm_id: firm.id, full_name: a.name, email: a.email, role: a.role, is_admin: Boolean(a.admin),
  }))), 'profiles');

  // 2. 14 departments (lead partners must exist first, so profiles came before)
  const leadFor = { ACC: ids.lead, HR: ids.second, OPS: ids.firm_manager };
  const depts = must(await db.from('departments').insert(DEPARTMENTS.map(([code, name]) => ({
    firm_id: firm.id, code, name, lead_partner_id: leadFor[code] ?? ids.firm_manager, default_publisher_id: ids.firm_manager,
  }))).select(), 'departments');
  const dept = Object.fromEntries(depts.map((d) => [d.code, d]));
  for (const a of ACCOUNTS) {
    must(await db.from('profiles').update({ department_id: dept[a.dept].id }).eq('user_id', ids[a.key]), 'profile department');
  }
  // secondary partners: the department lead → the second partner; firm manager skipped (stays None)
  const now = new Date().toISOString();
  must(await db.from('profiles').update({ secondary_partner_id: ids.second, partner_setup_at: now }).eq('user_id', ids.lead), 'lead secondary');
  must(await db.from('profiles').update({ partner_setup_at: now })
    .in('user_id', [ids.second, ids.firm_manager, ids.admin]), 'partner setup');

  // 3. folder template in every department + access rules + Publisher ability for Operations
  const folders = must(await db.from('folders').insert(depts.flatMap((d) => [
    ...WORKING_FOLDERS.map((name) => ({ firm_id: firm.id, department_id: d.id, name, kind: 'working' })),
    { firm_id: firm.id, department_id: d.id, name: PUBLISHED_FOLDER, kind: 'published' },
  ])).select(), 'folders');
  const rules = folders.filter((f) => f.kind === 'working').flatMap((f) => ['employee', 'manager', 'partner'].map((role) => ({
    firm_id: firm.id, folder_id: f.id, subject: 'role', subject_value: role, can_view: true, can_upload: true, can_publish: false,
  })));
  const opsPublished = folders.find((f) => f.department_id === dept.OPS.id && f.kind === 'published');
  rules.push({ firm_id: firm.id, folder_id: opsPublished.id, subject: 'user', subject_value: ids.firm_manager,
               can_view: true, can_upload: false, can_publish: true });
  must(await db.from('access_rules').insert(rules), 'access rules');
  must(await db.from('publishing_rules').insert(RULES.map((r) => ({ firm_id: firm.id, ...r }))), 'publishing rules');

  // 4. sample published documents, each with its files and version history
  let day = 0;
  for (const [home, title, category, tag, tagCodes, versions, period] of DOCUMENTS) {
    const pub = folders.find((f) => f.department_id === dept[home].id && f.kind === 'published');
    const current = versions.at(-1);
    const name = `${home}_${category.replace(/\s+/g, '')}_${title.replace(/[^A-Za-z0-9]/g, '')}_${current}_${period}`;
    const doc = must(await db.from('documents').insert({
      firm_id: firm.id, folder_id: pub.id, department_id: dept[home].id, title, category, period,
      description: `Demo copy of the ${title.toLowerCase()}.`, status: 'published', viewing_tag: tag,
      department_tags: tagCodes.map((c) => dept[c].id), owner_id: ids.admin, current_version: current, current_name: name,
      first_published_at: new Date(Date.now() - 400 * 864e5).toISOString(),
      last_published_at: new Date(Date.now() - (30 - day) * 864e5).toISOString(),
    }).select().single(), `document ${title}`);
    for (const v of versions) {
      const path = `${firm.id}/seed/${doc.id}/${v}.txt`;
      must(await db.storage.from('published').upload(path,
        new Blob([`Relay demo file\n${title} ${v}\n`], { type: 'text/plain' }), { upsert: true }), `upload ${title} ${v}`);
      const isCurrent = v === current;
      must(await db.from('document_versions').insert({
        firm_id: firm.id, document_id: doc.id, version: v, status: isCurrent ? 'published' : 'superseded',
        file_name: `${name.replace(current, v)}.txt`, storage_bucket: 'published', storage_path: path,
        change_type: v === versions[0] ? 'new' : 'major', change_note: v === versions[0] ? 'First version' : 'Yearly update',
        approved_by: [leadFor[home] ?? ids.firm_manager], approved_at: now, published_by: ids.firm_manager,
        published_at: isCurrent ? now : new Date(Date.now() - 400 * 864e5).toISOString(),
        superseded_at: isCurrent ? null : now,
      }), `version ${title} ${v}`);
    }
    if (day < 3) {
      must(await db.from('announcements').insert({ firm_id: firm.id, document_id: doc.id, version: current,
        change_note: `${title} ${current} is out` }), 'announcement');
    }
    day += 1;
  }

  console.log(`Seeded "${FIRM_NAME}": ${ACCOUNTS.length} accounts, ${depts.length} departments, ${folders.length} folders, ${DOCUMENTS.length} documents.`);
  console.log(`Invite code: ${firm.invite_code} · password for every seed account: ${PASSWORD}`);
  console.table(ACCOUNTS.map((a) => ({ email: a.email, role: a.role, department: a.dept, admin: Boolean(a.admin) })));
}

seed().catch((e) => { console.error('Seed failed:', e.message); process.exit(1); });