import GroceryItem from './GroceryItem.jsx';

export default function GroceryList({ items, onToggle, onDelete }) {
  if (items.length === 0) {
    return <p className="empty">Your list is empty — add something above</p>;
  }

  return (
    <ul className="grocery-list">
      {items.map((item) => (
        <GroceryItem key={item.id} item={item} onToggle={onToggle} onDelete={onDelete} />
      ))}
    </ul>
  );
}
