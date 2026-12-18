import { useEffect, useState } from 'react';
import AddItemForm from '../components/AddItemForm.jsx';
import GroceryList from '../components/GroceryList.jsx';
import ListSummary from '../components/ListSummary.jsx';
import StashBar from '../components/StashBar.jsx';
import * as api from '../services/groceryApi.js';

export default function GroceryListPage() {
  // `items` is what the server has saved. `stash` holds checkbox changes made on
  // this page that aren't sent yet: { [id]: purchased }.
  const [items, setItems] = useState([]);
  const [stash, setStash] = useState({});
  const [sending, setSending] = useState(false);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    api
      .getGroceries()
      .then(setItems)
      .catch(() => setError('Could not load your list. Is the server running?'))
      .finally(() => setLoading(false));
  }, []);

  async function run(action) {
    setError('');
    try {
      await action();
    } catch (err) {
      setError(err.message);
    }
  }

  function withoutIds(prevStash, keepId) {
    return Object.fromEntries(Object.entries(prevStash).filter(([id]) => keepId(id)));
  }

  const handleAdd = (item) =>
    run(async () => {
      const created = await api.addGrocery(item);
      setItems((prev) => [...prev, created]);
    });

  // Ticking a checkbox only changes the stash. Ticking it back to what the
  // server has removes it from the stash again.
  const handleToggle = (shown) => {
    const saved = items.find((i) => i.id === shown.id);
    const wanted = !shown.purchased;
    setStash((prev) => {
      const next = withoutIds(prev, (id) => id !== shown.id);
      if (saved && wanted !== saved.purchased) next[shown.id] = wanted;
      return next;
    });
  };

  const handleSendStash = () =>
    run(async () => {
      setSending(true);
      try {
        const updates = Object.entries(stash).map(([id, purchased]) => ({ id, purchased }));
        const updated = await api.updateManyGroceries(updates);
        const byId = new Map(updated.map((i) => [i.id, i]));
        setItems((prev) => prev.map((i) => byId.get(i.id) ?? i));
        // Keep only stash entries that still differ from what the server saved
        // (e.g. a box ticked again while the request was on its way).
        setStash((prev) =>
          withoutIds(prev, (id) => !byId.has(id) || prev[id] !== byId.get(id).purchased)
        );
      } finally {
        setSending(false);
      }
    });

  const handleDiscardStash = () => {
    setError('');
    setStash({});
  };

  const handleDelete = (id) =>
    run(async () => {
      await api.deleteGrocery(id);
      setItems((prev) => prev.filter((i) => i.id !== id));
      setStash((prev) => withoutIds(prev, (stashedId) => stashedId !== id));
    });

  const handleClearPurchased = () =>
    run(async () => {
      await api.clearPurchased();
      const removedIds = new Set(items.filter((i) => i.purchased).map((i) => i.id));
      setItems((prev) => prev.filter((i) => !i.purchased));
      setStash((prev) => withoutIds(prev, (id) => !removedIds.has(id)));
    });

  // What the page shows: the saved items with the stashed changes applied.
  const shownItems = items.map((i) => (i.id in stash ? { ...i, purchased: stash[i.id] } : i));
  // Unpurchased first, then purchased; each group keeps its original order.
  const sortedItems = [...shownItems].sort((a, b) => Number(a.purchased) - Number(b.purchased));
  const pendingIds = new Set(Object.keys(stash));
  const savedPurchasedCount = items.filter((i) => i.purchased).length;

  return (
    <section className="card">
      <h1 className="card-title">🛒 Grocery List</h1>
      <AddItemForm onAdd={handleAdd} />
      {error && <p className="error">{error}</p>}
      {loading ? (
        <p className="empty">Loading…</p>
      ) : (
        <GroceryList
          items={sortedItems}
          pendingIds={pendingIds}
          onToggle={handleToggle}
          onDelete={handleDelete}
        />
      )}
      <StashBar
        count={pendingIds.size}
        sending={sending}
        onSend={handleSendStash}
        onDiscard={handleDiscardStash}
      />
      {items.length > 0 && (
        <ListSummary
          total={items.length}
          purchased={savedPurchasedCount}
          onClearPurchased={handleClearPurchased}
        />
      )}
    </section>
  );
}
