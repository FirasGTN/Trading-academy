import { Link } from "react-router-dom";

const NotFoundPage = () => (
  <section className="flex min-h-[70vh] items-center justify-center px-4">
    <div className="glass-card max-w-lg p-8 text-center">
      <h1 className="font-display text-4xl font-semibold">Page not found</h1>
      <p className="mt-3 text-brand-muted">
        The page you requested does not exist or may have been moved.
      </p>
      <Link to="/" className="btn-primary mt-6 inline-flex">
        Go Home
      </Link>
    </div>
  </section>
);

export default NotFoundPage;
