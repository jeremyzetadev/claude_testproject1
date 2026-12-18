import { useEffect, useState } from 'react';
import AddItemForm from '../components/AddItemForm.jsx';
import GroceryList from '../components/GroceryList.jsx';
import ListSummary from '../components/ListSummary.jsx';
import StashBar from '../components/StashBar.jsx';
import useSelection from '../hooks/useSelection.js';
import * as api from '../services/groceryApi.js';

export default function GroceryListPage() {
  // `items` is the grocery list as the server has it. The selection holds the
  // items picked to send and how many of each.
  const [items, setItems] = useState([]);
  const [sending, setSending] = useState(false);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const picks = useSelection(items);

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

  const handleAdd = (item) =>
    run(async () => {
      const created = await api.addGrocery(item);
      setItems((prev) => [...prev, created]);
    });

  // Sends the picked amounts. The server takes them off the list and returns
  // what's left, so the list here shrinks to match.
  async function handleSend() {
    setSending(true);
    setError('');
    try {
      const sent = picks.picked;
      const { updated, removedIds } = await api.sendItems(sent);
      const removed = new Set(removedIds);
      const byId = new Map(updated.map((i) => [i.id, i]));
      setItems((prev) => prev.filter((i) => !removed.has(i.id)).map((i) => byId.get(i.id) ?? i));
      picks.unpick(sent.map((s) => s.id));
    } catch (err) {
      setError(err.message);
      // The list on screen may be out of date (another tab, or a server
      // restart). Reload it: picks for items that are gone are dropped and
      // amounts above what's left are capped, so the next try can work.
      try {
        setItems(await api.getGroceries());
      } catch {
        // keep the old list; the error message is already showing
      }
    } finally {
      setSending(false);
    }
  }

  const handleDiscard = () => {
    setError('');
    picks.clear();
  };

  const handleDelete = (id) =>
    run(async () => {
      await api.deleteGrocery(id);
      setItems((prev) => prev.filter((i) => i.id !== id));
      picks.unpick([id]);
    });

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
          selection={picks.selection}
          verb="send"
          onToggle={picks.toggle}
          onChangeQuantity={picks.setQuantity}
          onDelete={handleDelete}
        />
      )}
      <StashBar
        count={picks.count}
        units={picks.units}
        verb="send"
        busy={sending}
        onConfirm={handleSend}
        onDiscard={handleDiscard}
      />
      {items.length > 0 && <ListSummary total={items.length} units={totalUnits} />}
    </section>
  );
}
