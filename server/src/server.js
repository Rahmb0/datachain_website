import express from 'express';
import cors from 'cors';
import { db } from './db.js';
import { bountiesRouter } from './routes/bounties.js';
import { fulfillmentsRouter } from './routes/fulfillments.js';
import { agentsRouter } from './routes/agents.js';
import { usersRouter } from './routes/users.js';

const app = express();
app.use(cors());
app.use(express.json());

app.get('/api/health', (_req, res) => res.json({ ok: true }));
app.use('/api/bounties', bountiesRouter);
app.use('/api/fulfillments', fulfillmentsRouter);
app.use('/api/agents', agentsRouter);
app.use('/api/users', usersRouter);

app.use((err, _req, res, _next) => {
  console.error(err);
  res.status(err.status || 500).json({ error: err.message || 'server error' });
});

const port = Number(process.env.PORT) || 3001;
app.listen(port, () => {
  console.log(`datachain server listening on :${port}`);
  console.log(`  bounties: ${db.prepare('SELECT COUNT(*) AS c FROM bounties').get().c}`);
});
