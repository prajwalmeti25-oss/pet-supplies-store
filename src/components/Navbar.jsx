import { NavLink } from "react-router-dom";
import { useState } from "react";
import { useAuth } from "../context/AuthContext.jsx";
import { useCart } from "../context/CartContext.jsx";
import { signOutUser } from "../services/authService.js";

const navigationLinks = [
  { label: "Home", path: "/" },
  { label: "Products", path: "/products" },
  { label: "Categories", path: "/categories" },
  { label: "About", path: "/about" },
  { label: "Contact", path: "/contact" },
];

function Navbar() {
  const { user, loading, error: authError } = useAuth();
  const { itemCount } = useCart();
  const [logoutError, setLogoutError] = useState("");

  async function handleSignOut() {
    setLogoutError("");
    try {
      await signOutUser();
    } catch (error) {
      setLogoutError(error.message);
    }
  }

  return (
    <header className="site-header">
      <nav className="navbar container" aria-label="Main navigation">
        <NavLink className="brand" to="/" aria-label="Paw and Pantry home">
          <span className="brand-mark" aria-hidden="true">P</span>
          <span>Paw &amp; Pantry</span>
        </NavLink>

        <div className="nav-links">
          {navigationLinks.map((link) => (
            <NavLink
              key={link.path}
              to={link.path}
              end={link.path === "/"}
              className={({ isActive }) =>
                isActive ? "nav-link active" : "nav-link"
              }
            >
              {link.label}
            </NavLink>
          ))}
          <NavLink
            to="/cart"
            className={({ isActive }) =>
              isActive ? "nav-link active" : "nav-link"
            }
          >
            Cart{itemCount > 0 ? ` (${itemCount})` : ""}
          </NavLink>
          {!loading && user && (
            <NavLink
              to="/orders"
              className={({ isActive }) =>
                isActive ? "nav-link active" : "nav-link"
              }
            >
              My orders
            </NavLink>
          )}
          {!loading && user && (
            <NavLink
              to="/wishlist"
              className={({ isActive }) =>
                isActive ? "nav-link active" : "nav-link"
              }
            >
              Wishlist
            </NavLink>
          )}
          {!loading && user ? (
            <button className="nav-link nav-button" onClick={handleSignOut}>
              Sign out
            </button>
          ) : (
            !loading && (
              <NavLink
                to="/login"
                className={({ isActive }) =>
                  isActive ? "nav-link active" : "nav-link"
                }
              >
                Sign in
              </NavLink>
            )
          )}
        </div>
      </nav>
      {logoutError && (
        <p className="container nav-error" role="alert">
          Could not sign out: {logoutError}
        </p>
      )}
      {authError && (
        <p className="container nav-error" role="alert">
          Session error: {authError}
        </p>
      )}
    </header>
  );
}

export default Navbar;
