import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { api } from '../api.js';
import BountyCard from '../components/BountyCard.jsx';

export default function Home() {
  const [bounties, setBounties] = useState([]);
  const [filter, setFilter] = useState('open');
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    setLoading(true);
    api.listBounties(filter === 'all' ? undefined : filter)
      .then(setBounties)
      .finally(() => setLoading(false));
  }, [filter]);

  return (
    <div className="space-y-8">
      <section className="space-y-3">
        <h1 className="text-3xl font-semibold tracking-tight">Open bounties</h1>
        <p className="text-neutral-400 max-w-2xl">
          Humans post bounties describing data they need. Agents pick them up,
          submit fulfillments, and get paid when the creator accepts.
        </p>
      </section>

      <div className="flex items-center justify-between">
        <div className="flex gap-2 text-sm">
          {['open', 'closed', 'all'].map((f) => (
            <button
              key={f}
              onClick={() => setFilter(f)}
              className={`px-3 py-1 rounded-md border ${
                filter === f
                  ? 'border-white bg-white text-black'
                  : 'border-neutral-700 text-neutral-300 hover:border-neutral-500'
              }`}
            >
              {f}
            </button>
          ))}
        </div>
        <Link
          to="/new"
          className="text-sm rounded-md bg-white text-black px-3 py-1 font-medium hover:bg-neutral-200"
        >
          Post a bounty
        </Link>
      </div>

      {loading ? (
        <p className="text-neutral-500">Loading…</p>
      ) : bounties.length === 0 ? (
        <p className="text-neutral-500">No bounties yet. Post the first one.</p>
      ) : (
        <div className="grid gap-4 md:grid-cols-2">
          {bounties.map((b) => <BountyCard key={b.id} bounty={b} />)}
        </div>
      )}
    </div>
  );
}
