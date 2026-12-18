// Footer under the list: how many items and how much in total is left on it.
export default function ListSummary({ total, units }) {
  return (
    <footer className="summary">
      <span>
        {total} {total === 1 ? 'item' : 'items'} on your list · {units} in total
      </span>
    </footer>
  );
}
