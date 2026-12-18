import GroceryItem from './GroceryItem.jsx';

// selection: { [id]: quantity to send } for the items picked to send.
export default function GroceryList({
  items,
  selection = {},
  onToggle,
  onChangeSendQuantity,
  onDelete,
}) {
  if (items.length === 0) {
    return <p className="empty">Your list is empty — add something above</p>;
  }

  return (
    <ul className="grocery-list">
      {items.map((item) => (
        <GroceryItem
          key={item.id}
          item={item}
          selected={item.id in selection}
          sendQuantity={selection[item.id]}
          onToggle={onToggle}
          onChangeSendQuantity={onChangeSendQuantity}
          onDelete={onDelete}
        />
      ))}
    </ul>
  );
}
