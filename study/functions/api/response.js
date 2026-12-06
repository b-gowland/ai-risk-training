// POST /api/response — saves one study response and returns the Prolific
// completion link. Runs as a Cloudflare Pages Function on the study's own
// Pages project, with a D1 database bound as DB (see wrangler.toml).
//
// The completion code is a secret of the Pages project (COMPLETION_CODE), not
// in this public repo, so it is only handed out after an answer set is saved.

const MAX_BYTES = 20000;

export async function onRequestPost({ request, env }) {
  const text = await request.text();
  if (text.length > MAX_BYTES) return json({ error: 'too large' }, 413);
  let body;
  try { body = JSON.parse(text); } catch { return json({ error: 'not json' }, 400); }
  if (!body || typeof body !== 'object' || !body.consent || !body.pid || !body.version) {
    return json({ error: 'incomplete' }, 400);
  }
  const pid = String(body.pid).slice(0, 64);
  const studyId = String(body.studyId || '').slice(0, 64);
  const sessionId = String(body.sessionId || '').slice(0, 64);
  // The ids are stored in their own columns so they can be deleted after
  // payment without touching the answers.
  delete body.pid; delete body.studyId; delete body.sessionId;

  await env.DB.prepare(
    `INSERT INTO responses (created_at, prolific_pid, study_id, session_id, version, payload)
     VALUES (?1, ?2, ?3, ?4, ?5, ?6)
     ON CONFLICT (prolific_pid, study_id) DO NOTHING`,
  ).bind(new Date().toISOString(), pid, studyId, sessionId, String(body.version).slice(0, 32),
    JSON.stringify(body)).run();

  const code = encodeURIComponent(env.COMPLETION_CODE || '');
  return json({ completionUrl: `https://app.prolific.com/submissions/complete?cc=${code}` });
}

const json = (data, status = 200) => new Response(JSON.stringify(data), {
  status, headers: { 'content-type': 'application/json', 'cache-control': 'no-store' },
});
