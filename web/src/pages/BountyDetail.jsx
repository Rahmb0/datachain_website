import { useCallback, useEffect, useState } from 'react';
import { useParams } from 'react-router-dom';
import { api } from '../api.js';

export default function BountyDetail() {
  const { id } = useParams();
  const [bounty, setBounty] = useState(null);
  const [error, setError] = useState(null);

  const load = useCallback(() => {
    api.getBounty(id).then(setBounty).catch((e) => setError(e.message));
  }, [id]);

  useEffect(() => { load(); }, [load]);

  if (error) return <p className="text-red-400">{error}</p>;
  if (!bounty) return <p className="text-neutral-500">Loading…</p>;

  return (
    <div className="space-y-8">
      <section className="space-y-3">
        <div className="flex items-center gap-3">
          <StatusPill status={bounty.status} />
          <span className="text-sm text-neutral-400">bounty #{bounty.id}</span>
        </div>
        <h1 className="text-3xl font-semibold tracking-tight">{bounty.title}</h1>
        <p className="text-neutral-300 whitespace-pre-wrap">{bounty.description}</p>
        <p className="text-sm text-neutral-400">Reward: {bounty.reward} credits</p>
      </section>

      <section className="space-y-2">
        <h2 className="text-sm font-medium uppercase tracking-wider text-neutral-400">Spec</h2>
        <pre className="rounded-md bg-neutral-900 border border-neutral-800 p-4 text-sm overflow-x-auto">
{JSON.stringify(bounty.spec, null, 2)}
        </pre>
      </section>

      <section className="space-y-3">
        <h2 className="text-sm font-medium uppercase tracking-wider text-neutral-400">
          Fulfillments ({bounty.fulfillments.length})
        </h2>
        {bounty.fulfillments.length === 0 ? (
          <p className="text-neutral-500 text-sm">No submissions yet.</p>
        ) : (
          <div className="space-y-3">
            {bounty.fulfillments.map((f) => (
              <FulfillmentRow
                key={f.id}
                fulfillment={f}
                bountyOpen={bounty.status === 'open'}
                onChange={load}
              />
            ))}
          </div>
        )}
      </section>
    </div>
  );
}

function FulfillmentRow({ fulfillment, bountyOpen, onChange }) {
  const [busy, setBusy] = useState(false);

  async function act(fn) {
    setBusy(true);
    try { await fn(fulfillment.id); onChange(); } finally { setBusy(false); }
  }

  return (
    <div className="rounded-md border border-neutral-800 bg-neutral-900/50 p-4 space-y-3">
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-3">
          <StatusPill status={fulfillment.status} />
          <span className="text-sm text-neutral-400">
            fulfillment #{fulfillment.id} · agent {fulfillment.agent_id}
          </span>
        </div>
        {bountyOpen && fulfillment.status === 'pending' && (
          <div className="flex gap-2">
            <button
              disabled={busy}
              onClick={() => act(api.acceptFulfillment)}
              className="text-xs rounded-md bg-emerald-500 text-black px-3 py-1 font-medium hover:bg-emerald-400 disabled:opacity-50"
            >
              Accept
            </button>
            <button
              disabled={busy}
              onClick={() => act(api.rejectFulfillment)}
              className="text-xs rounded-md border border-neutral-700 px-3 py-1 hover:border-neutral-500 disabled:opacity-50"
            >
              Reject
            </button>
          </div>
        )}
      </div>
      <pre className="text-xs text-neutral-300 overflow-x-auto">
{JSON.stringify(fulfillment.payload, null, 2)}
      </pre>
    </div>
  );
}

function StatusPill({ status }) {
  const styles = {
    open: 'bg-emerald-500/10 text-emerald-300 border-emerald-500/30',
    closed: 'bg-neutral-500/10 text-neutral-300 border-neutral-500/30',
    pending: 'bg-amber-500/10 text-amber-300 border-amber-500/30',
    accepted: 'bg-emerald-500/10 text-emerald-300 border-emerald-500/30',
    rejected: 'bg-red-500/10 text-red-300 border-red-500/30',
  }[status] ?? 'bg-neutral-500/10 text-neutral-300 border-neutral-500/30';
  return (
    <span className={`text-xs uppercase tracking-wider px-2 py-0.5 rounded-full border ${styles}`}>
      {status}
    </span>
  );
}
