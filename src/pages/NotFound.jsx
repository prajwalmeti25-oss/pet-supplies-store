import { Link } from "react-router-dom";

function NotFound() {
  return (
    <section className="container content-page">
      <p className="eyebrow">Page not found</p>
      <h1>We could not find that page.</h1>
      <Link className="text-link" to="/">
        Return to home
      </Link>
    </section>
  );
}

export default NotFound;
