async function request(path, options = {}) {
  const res = await fetch(`/api${path}`, {
    headers: { 'Content-Type': 'application/json' },
    ...options,
    body: options.body ? JSON.stringify(options.body) : undefined,
  });
  if (!res.ok) {
    const err = await res.json().catch(() => ({ error: res.statusText }));
    throw new Error(err.error || 'request failed');
  }
  return res.json();
}

export const api = {
  listBounties: (status) => request(`/bounties${status ? `?status=${status}` : ''}`),
  getBounty: (id) => request(`/bounties/${id}`),
  createBounty: (body) => request('/bounties', { method: 'POST', body }),
  acceptFulfillment: (id) => request(`/fulfillments/${id}/accept`, { method: 'POST' }),
  rejectFulfillment: (id) => request(`/fulfillments/${id}/reject`, { method: 'POST' }),
  listAgents: () => request('/agents'),
  runAgent: (id) => request(`/agents/${id}/run`, { method: 'POST' }),
  listUsers: () => request('/users'),
};
