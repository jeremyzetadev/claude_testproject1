import { playClickSound } from '../utils/sound.js';

// One row of the list. Ticking the checkbox picks the item to send to the
// server; a picked item shows − / + buttons to choose how many to send
// (from 1 up to the quantity on the list).
export default function GroceryItem({
  item,
  selected = false,
  sendQuantity = item.quantity,
  onToggle,
  onChangeSendQuantity,
  onDelete,
}) {
  function handleToggle() {
    playClickSound(!selected); // higher note when picking, lower when unpicking
    onToggle(item);
  }

  return (
    <li className={`grocery-item${selected ? ' selected' : ''}`}>
      <label className="item-label">
        <input type="checkbox" checked={selected} onChange={handleToggle} />
        <span className="item-name">{item.name}</span>
      </label>
      {selected && (
        <span className="send-stepper">
          <button
            type="button"
            className="btn-step"
            onClick={() => onChangeSendQuantity(item.id, sendQuantity - 1)}
            disabled={sendQuantity <= 1}
            aria-label={`Send fewer ${item.name}`}
          >
            −
          </button>
          <span className="send-count">
            send {sendQuantity} of {item.quantity}
          </span>
          <button
            type="button"
            className="btn-step"
            onClick={() => onChangeSendQuantity(item.id, sendQuantity + 1)}
            disabled={sendQuantity >= item.quantity}
            aria-label={`Send more ${item.name}`}
          >
            +
          </button>
        </span>
      )}
      {!selected && item.quantity > 1 && <span className="item-qty">×{item.quantity}</span>}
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
