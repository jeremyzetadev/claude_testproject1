import { playClickSound } from '../utils/sound.js';

// `pending` means this item's checkbox change is in the stash and not sent to the server yet.
export default function GroceryItem({ item, pending = false, onToggle, onDelete }) {
  function handleToggle() {
    playClickSound(!item.purchased); // higher note when checking, lower when unchecking
    onToggle(item);
  }

  const classes = ['grocery-item', item.purchased && 'purchased', pending && 'pending']
    .filter(Boolean)
    .join(' ');

  return (
    <li className={classes}>
      <label className="item-label">
        <input type="checkbox" checked={item.purchased} onChange={handleToggle} />
        <span className="item-name">{item.name}</span>
      </label>
      {pending && <span className="item-pending">not sent</span>}
      {item.quantity > 1 && <span className="item-qty">×{item.quantity}</span>}
      <button
        type="button"
        className="btn-delete"
        onClick={() => onDelete(item.id)}
        aria-label={`Delete ${item.name}`}
      >
        ×
      </button>
    </li>
  );
}
