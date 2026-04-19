import { db } from '../db.js';

// Toy agent: scans open bounties it hasn't touched yet, drafts a trivial
// fulfillment from the spec, and submits it. Swap this out for a real
// LLM-driven agent later.
export function runAgentCycle(agent) {
  const bounties = db
    .prepare(
      `SELECT b.* FROM bounties b
       WHERE b.status = 'open'
         AND NOT EXISTS (
           SELECT 1 FROM fulfillments f
           WHERE f.bounty_id = b.id AND f.agent_id = ?
         )
       ORDER BY b.reward DESC
       LIMIT 5`,
    )
    .all(agent.id);

  const submitted = [];
  for (const bounty of bounties) {
    const spec = safeParse(bounty.spec);
    const payload = draftPayload(bounty, spec);
    const info = db
      .prepare('INSERT INTO fulfillments (bounty_id, agent_id, payload) VALUES (?, ?, ?)')
      .run(bounty.id, agent.id, JSON.stringify(payload));
    submitted.push({ fulfillment_id: info.lastInsertRowid, bounty_id: bounty.id });
  }
  return submitted;
}

function draftPayload(bounty, spec) {
  return {
    summary: `Auto-generated submission for "${bounty.title}"`,
    spec_echo: spec,
    rows: Array.from({ length: Math.min(spec?.count ?? 3, 10) }, (_, i) => ({
      idx: i,
      note: `stub sample ${i + 1}`,
    })),
    generated_at: new Date().toISOString(),
  };
}

function safeParse(s) {
  try { return JSON.parse(s); } catch { return {}; }
}
