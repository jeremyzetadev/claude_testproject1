import { useEffect, useState } from 'react';
import AddItemForm from '../components/AddItemForm.jsx';
import GroceryList from '../components/GroceryList.jsx';
import ListSummary from '../components/ListSummary.jsx';
import StashBar from '../components/StashBar.jsx';
import * as api from '../services/groceryApi.js';

export default function GroceryListPage() {
  // `items` is the grocery list as the server has it. `selection` holds the
  // items picked to send and how many of each: { [id]: quantity }.
  const [items, setItems] = useState([]);
  const [selection, setSelection] = useState({});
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

  function withoutIds(prev, drop) {
    return Object.fromEntries(Object.entries(prev).filter(([id]) => !drop.has(id)));
  }

  const handleAdd = (item) =>
    run(async () => {
      const created = await api.addGrocery(item);
      setItems((prev) => [...prev, created]);
    });

  // Ticking picks the item with its whole quantity; unticking unpicks it.
  const handleToggle = (item) => {
    setSelection((prev) =>
      item.id in prev ? withoutIds(prev, new Set([item.id])) : { ...prev, [item.id]: item.quantity }
    );
  };

  // − / + on a picked item, kept between 1 and the quantity on the list.
  const handleChangeSendQuantity = (id, quantity) => {
    const item = items.find((i) => i.id === id);
    if (!item) return;
    const clamped = Math.min(Math.max(quantity, 1), item.quantity);
    setSelection((prev) => (id in prev ? { ...prev, [id]: clamped } : prev));
  };

  // Sends the picked amounts. The server takes them off the list and returns
  // what's left, so the list here shrinks to match.
  const handleSend = () =>
    run(async () => {
      setSending(true);
      try {
        const sent = Object.entries(selection).map(([id, quantity]) => ({ id, quantity }));
        const { updated, removedIds } = await api.sendItems(sent);
        const removed = new Set(removedIds);
        const byId = new Map(updated.map((i) => [i.id, i]));
        setItems((prev) => prev.filter((i) => !removed.has(i.id)).map((i) => byId.get(i.id) ?? i));
        setSelection((prev) => withoutIds(prev, new Set(sent.map((s) => s.id))));
      } finally {
        setSending(false);
      }
    });

  const handleDiscard = () => {
    setError('');
    setSelection({});
  };

  const handleDelete = (id) =>
    run(async () => {
      await api.deleteGrocery(id);
      setItems((prev) => prev.filter((i) => i.id !== id));
      setSelection((prev) => withoutIds(prev, new Set([id])));
    });

  const pickedCount = Object.keys(selection).length;
  const pickedUnits = Object.values(selection).reduce((sum, q) => sum + q, 0);
  const totalUnits = items.reduce((sum, i) => sum + i.quantity, 0);

  return (
    <section className="card">
      <h1 className="card-title">🛒 Grocery List</h1>
      <AddItemForm onAdd={handleAdd} />
      {error && <p className="error">{error}</p>}
      {loading ? (
        <p className="empty">Loading…</p>
      ) : (
        <GroceryList
          items={items}
          selection={selection}
          onToggle={handleToggle}
          onChangeSendQuantity={handleChangeSendQuantity}
          onDelete={handleDelete}
        />
      )}
      <StashBar
        count={pickedCount}
        units={pickedUnits}
        sending={sending}
        onSend={handleSend}
        onDiscard={handleDiscard}
      />
      {items.length > 0 && <ListSummary total={items.length} units={totalUnits} />}
    </section>
  );
}
