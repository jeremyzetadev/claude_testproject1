import { useState } from 'react';

export default function AddItemForm({ onAdd }) {
  const [name, setName] = useState('');
  const [quantity, setQuantity] = useState(1);

  function handleSubmit(e) {
    e.preventDefault();
    const trimmed = name.trim();
    if (!trimmed) return;
    onAdd({ name: trimmed, quantity: Number(quantity) || 1 });
    setName('');
    setQuantity(1);
  }

  return (
    <form className="add-form" onSubmit={handleSubmit}>
      <input
        className="add-name"
        type="text"
        placeholder="Add an item, e.g. Apples"
        value={name}
        onChange={(e) => setName(e.target.value)}
        aria-label="Item name"
      />
      <input
        className="add-qty"
        type="number"
        min="1"
        value={quantity}
        onChange={(e) => setQuantity(e.target.value)}
        aria-label="Quantity"
      />
      <button type="submit" className="btn-primary" disabled={!name.trim()}>
        Add
      </button>
    </form>
  );
}
