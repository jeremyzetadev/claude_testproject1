export default function GroceryItem({ item, onToggle, onDelete }) {
  return (
    <li className={`grocery-item${item.purchased ? ' purchased' : ''}`}>
      <label className="item-label">
        <input type="checkbox" checked={item.purchased} onChange={() => onToggle(item)} />
        <span className="item-name">{item.name}</span>
      </label>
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
