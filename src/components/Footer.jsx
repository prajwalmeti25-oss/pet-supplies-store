import { Link } from "react-router-dom";

function Footer() {
  return (
    <footer className="site-footer">
      <div className="container footer-content">
        <div>
          <Link className="footer-brand" to="/">
            Paw &amp; Pantry
          </Link>
          <p>Everyday supplies for the pets in your family.</p>
        </div>
        <div className="footer-links">
          <Link to="/products">Browse products</Link>
          <Link to="/categories">Categories</Link>
          <Link to="/about">About</Link>
          <Link to="/contact">Contact</Link>
        </div>
        <p className="footer-note">Student project · Catalogue preview data</p>
      </div>
    </footer>
  );
}

export default Footer;
