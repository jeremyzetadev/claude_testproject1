const BASE_URL = '/api/groceries';

async function request(url, options = {}) {
  const res = await fetch(url, {
    headers: { 'Content-Type': 'application/json' },
    ...options,
  });
  if (res.status === 204) return null;
  const data = await res.json().catch(() => null);
  if (!res.ok) {
    throw new Error(data?.error || `Request failed (${res.status})`);
  }
  return data;
}

export function getGroceries() {
  return request(BASE_URL);
}

export function addGrocery({ name, quantity }) {
  return request(BASE_URL, {
    method: 'POST',
    body: JSON.stringify({ name, quantity }),
  });
}

export function deleteGrocery(id) {
  return request(`${BASE_URL}/${id}`, { method: 'DELETE' });
}

// "Send to server": items is [{ id, quantity }]. The server takes those amounts
// off the grocery list (all or nothing) and returns
// { batch, updated: [items with some left], removedIds: [ids fully sent] }.
export function sendItems(items) {
  return request('/api/sent', {
    method: 'POST',
    body: JSON.stringify({ items }),
  });
}

// Server status: { status, time, startedAt, uptimeSeconds, nodeVersion, memoryMb,
// lists: { groceries: { items, quantity }, server: { items, quantity }, sends } }.
export function getHealth() {
  return request('/api/health');
}

// The server list, what the server holds now: [{ id, name, quantity }].
export function getStored() {
  return request('/api/stored');
}

// "Get from server": items is [{ id, quantity }] with server-list ids. The
// server moves those amounts back to the grocery list (all or nothing) and
// returns { retrieved: [{ name, quantity }], stored, groceries } (both full lists).
export function retrieveItems(items) {
  return request('/api/stored/retrieve', {
    method: 'POST',
    body: JSON.stringify({ items }),
  });
}
