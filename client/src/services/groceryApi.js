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

export function updateGrocery(id, changes) {
  return request(`${BASE_URL}/${id}`, {
    method: 'PATCH',
    body: JSON.stringify(changes),
  });
}

export function deleteGrocery(id) {
  return request(`${BASE_URL}/${id}`, { method: 'DELETE' });
}

export function clearPurchased() {
  return request(`${BASE_URL}?purchased=true`, { method: 'DELETE' });
}
