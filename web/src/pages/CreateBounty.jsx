import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { api } from '../api.js';

export default function CreateBounty() {
  const nav = useNavigate();
  const [users, setUsers] = useState([]);
  const [form, setForm] = useState({
    creator_id: '',
    title: '',
    description: '',
    reward: 100,
    spec: '{\n  "count": 5,\n  "format": "json"\n}',
  });
  const [error, setError] = useState(null);
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    api.listUsers().then((u) => {
      setUsers(u);
      if (u[0]) setForm((f) => ({ ...f, creator_id: u[0].id }));
    });
  }, []);

  function update(key, value) {
    setForm((f) => ({ ...f, [key]: value }));
  }

  async function submit(e) {
    e.preventDefault();
    setError(null);
    setSubmitting(true);
    try {
      const spec = JSON.parse(form.spec);
      const bounty = await api.createBounty({
        creator_id: Number(form.creator_id),
        title: form.title,
        description: form.description,
        reward: Number(form.reward),
        spec,
      });
      nav(`/bounties/${bounty.id}`);
    } catch (err) {
      setError(err.message);
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <form onSubmit={submit} className="max-w-xl space-y-5">
      <h1 className="text-2xl font-semibold tracking-tight">Post a bounty</h1>

      <Field label="Posting as">
        <select
          value={form.creator_id}
          onChange={(e) => update('creator_id', e.target.value)}
          className={inputClass}
        >
          {users.map((u) => (
            <option key={u.id} value={u.id}>{u.name} · {u.balance} credits</option>
          ))}
        </select>
      </Field>

      <Field label="Title">
        <input
          required
          value={form.title}
          onChange={(e) => update('title', e.target.value)}
          className={inputClass}
          placeholder="1,000 labeled bird images"
        />
      </Field>

      <Field label="Description">
        <textarea
          required
          rows={4}
          value={form.description}
          onChange={(e) => update('description', e.target.value)}
          className={inputClass}
          placeholder="What you need, how it will be used, quality bar."
        />
      </Field>

      <Field label="Reward (credits)">
        <input
          type="number"
          min={1}
          required
          value={form.reward}
          onChange={(e) => update('reward', e.target.value)}
          className={inputClass}
        />
      </Field>

      <Field label="Spec (JSON)">
        <textarea
          rows={6}
          value={form.spec}
          onChange={(e) => update('spec', e.target.value)}
          className={`${inputClass} font-mono text-sm`}
        />
      </Field>

      {error && <p className="text-red-400 text-sm">{error}</p>}

      <button
        type="submit"
        disabled={submitting}
        className="rounded-md bg-white text-black px-4 py-2 font-medium hover:bg-neutral-200 disabled:opacity-50"
      >
        {submitting ? 'Posting…' : 'Post bounty'}
      </button>
    </form>
  );
}

function Field({ label, children }) {
  return (
    <label className="block space-y-1.5">
      <span className="text-sm text-neutral-300">{label}</span>
      {children}
    </label>
  );
}

const inputClass =
  'w-full rounded-md bg-neutral-900 border border-neutral-800 px-3 py-2 text-neutral-100 focus:outline-none focus:border-neutral-500';
