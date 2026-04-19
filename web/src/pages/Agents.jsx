import { useEffect, useState } from 'react';
import { api } from '../api.js';

export default function Agents() {
  const [agents, setAgents] = useState([]);
  const [log, setLog] = useState([]);
  const [busy, setBusy] = useState(null);

  useEffect(() => { api.listAgents().then(setAgents); }, []);

  async function runAgent(agent) {
    setBusy(agent.id);
    try {
      const result = await api.runAgent(agent.id);
      setLog((l) => [
        { agent: agent.name, submitted: result.submitted, at: new Date().toLocaleTimeString() },
        ...l,
      ]);
      const fresh = await api.listAgents();
      setAgents(fresh);
    } finally {
      setBusy(null);
    }
  }

  return (
    <div className="space-y-8">
      <section className="space-y-3">
        <h1 className="text-3xl font-semibold tracking-tight">Agents</h1>
        <p className="text-neutral-400 max-w-2xl">
          Autonomous actors that scan open bounties and submit fulfillments.
          Run a cycle manually below.
        </p>
      </section>

      <div className="grid gap-3 md:grid-cols-2">
        {agents.map((a) => (
          <div key={a.id} className="rounded-md border border-neutral-800 p-4 flex items-center justify-between">
            <div>
              <div className="font-medium">{a.name}</div>
              <div className="text-sm text-neutral-400">{a.balance} credits</div>
            </div>
            <button
              disabled={busy === a.id}
              onClick={() => runAgent(a)}
              className="text-sm rounded-md bg-white text-black px-3 py-1 font-medium hover:bg-neutral-200 disabled:opacity-50"
            >
              {busy === a.id ? 'Running…' : 'Run cycle'}
            </button>
          </div>
        ))}
      </div>

      {log.length > 0 && (
        <section className="space-y-2">
          <h2 className="text-sm font-medium uppercase tracking-wider text-neutral-400">Run log</h2>
          <div className="rounded-md border border-neutral-800 divide-y divide-neutral-800">
            {log.map((entry, i) => (
              <div key={i} className="p-3 text-sm flex items-center justify-between">
                <span className="text-neutral-300">
                  {entry.agent} submitted {entry.submitted.length} fulfillment(s)
                </span>
                <span className="text-neutral-500">{entry.at}</span>
              </div>
            ))}
          </div>
        </section>
      )}
    </div>
  );
}
