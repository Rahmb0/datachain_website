import { Router } from 'express';
import { db } from '../db.js';
import { runAgentCycle } from '../agent/stubAgent.js';

export const agentsRouter = Router();

agentsRouter.get('/', (_req, res) => {
  res.json(db.prepare('SELECT * FROM agents ORDER BY id').all());
});

agentsRouter.post('/:id/run', (req, res) => {
  const id = Number(req.params.id);
  const agent = db.prepare('SELECT * FROM agents WHERE id = ?').get(id);
  if (!agent) return res.status(404).json({ error: 'agent not found' });
  const submitted = runAgentCycle(agent);
  res.json({ agent_id: id, submitted });
});
