import GroceryItem from './GroceryItem.jsx';

// A list of items that can be picked to move. selection: { [id]: quantity }.
// verb: "send" (grocery list) or "get" (server list). onDelete is optional.
export default function GroceryList({
  items,
  selection = {},
  verb = 'send',
  emptyText = 'Your list is empty — add something above',
  onToggle,
  onChangeQuantity,
  onDelete,
}) {
  if (items.length === 0) {
    return <p className="empty">{emptyText}</p>;
  }

  return (
    <ul className="grocery-list">
      {items.map((item) => (
        <GroceryItem
          key={item.id}
          item={item}
          selected={item.id in selection}
          moveQuantity={selection[item.id]}
          verb={verb}
          onToggle={onToggle}
          onChangeQuantity={onChangeQuantity}
          onDelete={onDelete}
        />
      ))}
    </ul>
  );
}
