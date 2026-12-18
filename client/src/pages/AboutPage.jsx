export default function AboutPage() {
  return (
    <section className="card">
      <h1 className="card-title">About</h1>
      <p>
        A simple grocery list. Add the things you need, tick them off as you shop, and clear the
        purchased ones when you're done.
      </p>
      <p className="muted">
        Built with React on the front end and Node.js with Express on the back end. The list is
        stored in the server's memory, so it resets when the server restarts.
      </p>
    </section>
  );
}
