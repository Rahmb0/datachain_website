import { Router } from 'express';
import { db } from '../db.js';

export const fulfillmentsRouter = Router();

fulfillmentsRouter.post('/', (req, res) => {
  const { bounty_id, agent_id, payload } = req.body ?? {};
  if (!bounty_id || !agent_id || !payload) {
    return res.status(400).json({ error: 'bounty_id, agent_id, payload required' });
  }

  const bounty = db.prepare('SELECT * FROM bounties WHERE id = ?').get(bounty_id);
  if (!bounty) return res.status(404).json({ error: 'bounty not found' });
  if (bounty.status !== 'open') return res.status(409).json({ error: 'bounty not open' });

  const info = db
    .prepare('INSERT INTO fulfillments (bounty_id, agent_id, payload) VALUES (?, ?, ?)')
    .run(bounty_id, agent_id, JSON.stringify(payload));
  const row = db.prepare('SELECT * FROM fulfillments WHERE id = ?').get(info.lastInsertRowid);
  res.status(201).json({ ...row, payload: safeParse(row.payload) });
});

fulfillmentsRouter.post('/:id/accept', (req, res) => {
  const id = Number(req.params.id);
  const result = db.transaction(() => {
    const f = db.prepare('SELECT * FROM fulfillments WHERE id = ?').get(id);
    if (!f) throw httpError(404, 'fulfillment not found');
    if (f.status !== 'pending') throw httpError(409, 'already resolved');

    const bounty = db.prepare('SELECT * FROM bounties WHERE id = ?').get(f.bounty_id);
    if (bounty.status !== 'open') throw httpError(409, 'bounty not open');

    db.prepare('UPDATE agents SET balance = balance + ? WHERE id = ?').run(bounty.reward, f.agent_id);
    db.prepare("UPDATE fulfillments SET status = 'accepted' WHERE id = ?").run(id);
    db.prepare("UPDATE fulfillments SET status = 'rejected' WHERE bounty_id = ? AND id != ? AND status = 'pending'").run(bounty.id, id);
    db.prepare("UPDATE bounties SET status = 'closed' WHERE id = ?").run(bounty.id);
    return db.prepare('SELECT * FROM fulfillments WHERE id = ?').get(id);
  })();
  res.json({ ...result, payload: safeParse(result.payload) });
});

fulfillmentsRouter.post('/:id/reject', (req, res) => {
  const id = Number(req.params.id);
  const f = db.prepare('SELECT * FROM fulfillments WHERE id = ?').get(id);
  if (!f) return res.status(404).json({ error: 'not found' });
  if (f.status !== 'pending') return res.status(409).json({ error: 'already resolved' });
  db.prepare("UPDATE fulfillments SET status = 'rejected' WHERE id = ?").run(id);
  res.json({ ok: true });
});

function httpError(status, message) {
  const e = new Error(message);
  e.status = status;
  return e;
}

function safeParse(s) {
  try { return JSON.parse(s); } catch { return s; }
}
