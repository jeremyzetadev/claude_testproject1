import { useEffect, useState } from 'react';
import AddItemForm from '../components/AddItemForm.jsx';
import GroceryList from '../components/GroceryList.jsx';
import ListSummary from '../components/ListSummary.jsx';
import * as api from '../services/groceryApi.js';

export default function GroceryListPage() {
  const [items, setItems] = useState([]);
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

  const handleAdd = (item) =>
    run(async () => {
      const created = await api.addGrocery(item);
      setItems((prev) => [...prev, created]);
    });

  const handleToggle = (item) =>
    run(async () => {
      const updated = await api.updateGrocery(item.id, { purchased: !item.purchased });
      setItems((prev) => prev.map((i) => (i.id === updated.id ? updated : i)));
    });

  const handleDelete = (id) =>
    run(async () => {
      await api.deleteGrocery(id);
      setItems((prev) => prev.filter((i) => i.id !== id));
    });

  const handleClearPurchased = () =>
    run(async () => {
      await api.clearPurchased();
      setItems((prev) => prev.filter((i) => !i.purchased));
    });

  // Unpurchased first, then purchased; each group keeps its original order.
  const sortedItems = [...items].sort((a, b) => Number(a.purchased) - Number(b.purchased));
  const purchasedCount = items.filter((i) => i.purchased).length;

  return (
    <section className="card">
      <h1 className="card-title">🛒 Grocery List</h1>
      <AddItemForm onAdd={handleAdd} />
      {error && <p className="error">{error}</p>}
      {loading ? (
        <p className="empty">Loading…</p>
      ) : (
        <GroceryList items={sortedItems} onToggle={handleToggle} onDelete={handleDelete} />
      )}
      {items.length > 0 && (
        <ListSummary
          total={items.length}
          purchased={purchasedCount}
          onClearPurchased={handleClearPurchased}
        />
      )}
    </section>
  );
}
