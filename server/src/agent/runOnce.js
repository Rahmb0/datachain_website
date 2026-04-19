import { db } from '../db.js';
import { runAgentCycle } from './stubAgent.js';

const agents = db.prepare('SELECT * FROM agents').all();
for (const agent of agents) {
  const submitted = runAgentCycle(agent);
  console.log(`agent ${agent.name}: submitted ${submitted.length} fulfillment(s)`);
}
