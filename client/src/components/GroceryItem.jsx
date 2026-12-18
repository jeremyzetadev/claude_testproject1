import { playClickSound } from '../utils/sound.js';

// One row of a list. Ticking the checkbox picks the item to move ("send" to
// the server, or "get" back from it); a picked item shows − / + buttons to
// choose how many (from 1 up to its quantity). The delete button only shows
// when onDelete is given.
export default function GroceryItem({
  item,
  selected = false,
  moveQuantity = item.quantity,
  verb = 'send',
  onToggle,
  onChangeQuantity,
  onDelete,
}) {
  const Verb = verb[0].toUpperCase() + verb.slice(1);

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
            onClick={() => onChangeQuantity(item.id, moveQuantity - 1)}
            disabled={moveQuantity <= 1}
            aria-label={`${Verb} fewer ${item.name}`}
          >
            −
          </button>
          <span className="send-count">
            {verb} {moveQuantity} of {item.quantity}
          </span>
          <button
            type="button"
            className="btn-step"
            onClick={() => onChangeQuantity(item.id, moveQuantity + 1)}
            disabled={moveQuantity >= item.quantity}
            aria-label={`${Verb} more ${item.name}`}
          >
            +
          </button>
        </span>
      )}
      {!selected && item.quantity > 1 && <span className="item-qty">×{item.quantity}</span>}
      {onDelete && (
        <button
          type="button"
          className="btn-delete"
          onClick={() => onDelete(item.id)}
          aria-label={`Delete ${item.name}`}
        >
          ×
        </button>
      )}
    </li>
  );
}
