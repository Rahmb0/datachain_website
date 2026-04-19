import { Router } from 'express';
import { db } from '../db.js';

export const bountiesRouter = Router();

bountiesRouter.get('/', (req, res) => {
  const status = req.query.status;
  const rows = status
    ? db.prepare('SELECT * FROM bounties WHERE status = ? ORDER BY id DESC').all(status)
    : db.prepare('SELECT * FROM bounties ORDER BY id DESC').all();
  res.json(rows.map(hydrate));
});

bountiesRouter.get('/:id', (req, res) => {
  const bounty = db.prepare('SELECT * FROM bounties WHERE id = ?').get(req.params.id);
  if (!bounty) return res.status(404).json({ error: 'not found' });
  const fulfillments = db
    .prepare('SELECT * FROM fulfillments WHERE bounty_id = ? ORDER BY id DESC')
    .all(bounty.id);
  res.json({ ...hydrate(bounty), fulfillments: fulfillments.map(hydrateFulfillment) });
});

bountiesRouter.post('/', (req, res) => {
  const { creator_id, title, description, spec, reward } = req.body ?? {};
  if (!creator_id || !title || !description || !reward) {
    return res.status(400).json({ error: 'creator_id, title, description, reward required' });
  }

  const creator = db.prepare('SELECT * FROM users WHERE id = ?').get(creator_id);
  if (!creator) return res.status(400).json({ error: 'unknown creator' });
  if (creator.balance < reward) return res.status(400).json({ error: 'insufficient balance' });

  const tx = db.transaction(() => {
    db.prepare('UPDATE users SET balance = balance - ? WHERE id = ?').run(reward, creator_id);
    const info = db
      .prepare(
        'INSERT INTO bounties (creator_id, title, description, spec, reward) VALUES (?, ?, ?, ?, ?)',
      )
      .run(creator_id, title, description, JSON.stringify(spec ?? {}), reward);
    return db.prepare('SELECT * FROM bounties WHERE id = ?').get(info.lastInsertRowid);
  });

  res.status(201).json(hydrate(tx()));
});

function hydrate(row) {
  return { ...row, spec: safeParse(row.spec) };
}

function hydrateFulfillment(row) {
  return { ...row, payload: safeParse(row.payload) };
}

function safeParse(s) {
  try { return JSON.parse(s); } catch { return s; }
}
