import { Link } from 'react-router-dom';

export default function NotFoundPage() {
  return (
    <section className="card">
      <h1 className="card-title">Page not found</h1>
      <p>
        That page doesn't exist. <Link to="/">Back to your grocery list</Link>
      </p>
    </section>
  );
}
