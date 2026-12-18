import { useState } from 'react';

// Picking items from a list to move them, with how many of each:
// selection is { [id]: quantity }. Used by the grocery list ("Send to server")
// and the server list ("Get from server").
export default function useSelection(items) {
  const [selection, setSelection] = useState({});

  // Ticking picks the item with its whole quantity; unticking unpicks it.
  function toggle(item) {
    setSelection((prev) => {
      if (item.id in prev) return without(prev, [item.id]);
      return { ...prev, [item.id]: item.quantity };
    });
  }

  // − / + on a picked item, kept between 1 and the item's quantity.
  function setQuantity(id, quantity) {
    const item = items.find((i) => i.id === id);
    if (!item) return;
    const clamped = Math.min(Math.max(quantity, 1), item.quantity);
    setSelection((prev) => (id in prev ? { ...prev, [id]: clamped } : prev));
  }

  function unpick(ids) {
    setSelection((prev) => without(prev, ids));
  }

  function clear() {
    setSelection({});
  }

  // Picks whose item is gone are ignored, and amounts above an item's current
  // quantity (it shrank) are capped, so callers never send stale amounts.
  const valid = {};
  for (const item of items) {
    if (item.id in selection) valid[item.id] = Math.min(selection[item.id], item.quantity);
  }
  const picked = Object.entries(valid).map(([id, quantity]) => ({ id, quantity }));

  return {
    selection: valid,
    picked,
    count: picked.length,
    units: picked.reduce((sum, p) => sum + p.quantity, 0),
    toggle,
    setQuantity,
    unpick,
    clear,
  };
}

function without(selection, ids) {
  const drop = new Set(ids);
  return Object.fromEntries(Object.entries(selection).filter(([id]) => !drop.has(id)));
}
