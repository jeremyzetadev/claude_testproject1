export default function ListSummary({ total, purchased, onClearPurchased }) {
  return (
    <footer className="summary">
      <span>
        {purchased} of {total} purchased
      </span>
      {purchased > 0 && (
        <button type="button" className="btn-link" onClick={onClearPurchased}>
          Clear purchased
        </button>
      )}
    </footer>
  );
}
