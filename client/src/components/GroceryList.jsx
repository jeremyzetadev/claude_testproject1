import GroceryItem from './GroceryItem.jsx';

// pendingIds: ids of items whose checkbox change is in the stash (not sent yet).
export default function GroceryList({ items, pendingIds = new Set(), onToggle, onDelete }) {
  if (items.length === 0) {
    return <p className="empty">Your list is empty — add something above</p>;
  }

  return (
    <ul className="grocery-list">
      {items.map((item) => (
        <GroceryItem
          key={item.id}
          item={item}
          pending={pendingIds.has(item.id)}
          onToggle={onToggle}
          onDelete={onDelete}
        />
      ))}
    </ul>
  );
}
