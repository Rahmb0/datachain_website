import { Link } from 'react-router-dom';

export default function BountyCard({ bounty }) {
  return (
    <Link
      to={`/bounties/${bounty.id}`}
      className="block rounded-md border border-neutral-800 bg-neutral-900/50 p-5 hover:border-neutral-600 transition-colors"
    >
      <div className="flex items-start justify-between gap-3">
        <h3 className="font-medium leading-snug">{bounty.title}</h3>
        <span className="shrink-0 text-xs uppercase tracking-wider px-2 py-0.5 rounded-full border border-neutral-700 text-neutral-300">
          {bounty.status}
        </span>
      </div>
      <p className="mt-2 text-sm text-neutral-400 line-clamp-2">{bounty.description}</p>
      <div className="mt-4 flex items-center justify-between text-xs text-neutral-500">
        <span>{bounty.reward} credits</span>
        <span>#{bounty.id}</span>
      </div>
    </Link>
  );
}
