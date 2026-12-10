import { useState } from "react";
import { Link, useLocation, useNavigate } from "react-router-dom";
import ConfigurationNotice from "../components/ConfigurationNotice.jsx";
import { isSupabaseConfigured } from "../lib/supabase.js";
import { signInUser } from "../services/authService.js";

function Login() {
  const navigate = useNavigate();
  const location = useLocation();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [showPassword, setShowPassword] = useState(false);

  async function handleSubmit(event) {
    event.preventDefault();
    setError("");
    setSubmitting(true);

    try {
      await signInUser({ email: email.trim(), password });
      const returnPath = location.state?.from?.pathname ?? "/products";
      navigate(returnPath, { replace: true });
    } catch (loginError) {
      setError(loginError.message);
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <section className="auth-page">
      <div className="auth-shell">
        <aside className="auth-story" aria-label="Paw and Pantry membership">
          <Link className="auth-story-brand" to="/">
            <span className="auth-brand-mark" aria-hidden="true">P</span>
            <span>Paw &amp; Pantry</span>
          </Link>
          <div className="auth-story-copy">
            <span className="auth-story-icon" aria-hidden="true">🐾</span>
            <p className="eyebrow">Made for everyday care</p>
            <h2>Everything for your pet, in one place.</h2>
            <p>
              Save favourites, manage your cart and keep track of every order.
            </p>
          </div>
        </aside>

        <div className="auth-card">
          <div className="auth-card-heading">
            <p className="eyebrow">Welcome back</p>
            <h1>Sign in to your account</h1>
            <p className="intro">Access your cart, wishlist and order history.</p>
          </div>

          {!isSupabaseConfigured && (
            <ConfigurationNotice>
              Authentication is unavailable until Supabase is configured. No
              account will be created in preview mode.
            </ConfigurationNotice>
          )}
          {error && (
            <p className="auth-error" role="alert">
              {error}
            </p>
          )}

          <form className="auth-form" onSubmit={handleSubmit}>
            <div className="auth-field">
              <label htmlFor="login-email">Email address</label>
              <input
                id="login-email"
                type="email"
                autoComplete="email"
                placeholder="you@example.com"
                required
                maxLength="254"
                value={email}
                onChange={(event) => setEmail(event.target.value)}
                disabled={!isSupabaseConfigured || submitting}
              />
            </div>

            <div className="auth-field">
              <label htmlFor="login-password">Password</label>
              <div className="password-input">
                <input
                  id="login-password"
                  type={showPassword ? "text" : "password"}
                  autoComplete="current-password"
                  placeholder="Enter your password"
                  required
                  value={password}
                  onChange={(event) => setPassword(event.target.value)}
                  disabled={!isSupabaseConfigured || submitting}
                />
                <button
                  className="password-toggle"
                  type="button"
                  aria-label={showPassword ? "Hide password" : "Show password"}
                  aria-pressed={showPassword}
                  onClick={() => setShowPassword((current) => !current)}
                  disabled={!isSupabaseConfigured || submitting}
                >
                  {showPassword ? "Hide" : "Show"}
                </button>
              </div>
            </div>

            <button
              className="auth-submit"
              type="submit"
              disabled={!isSupabaseConfigured || submitting}
            >
              {submitting ? "Signing in…" : "Sign in"}
            </button>
            <p className="auth-footnote">
              New to Paw &amp; Pantry?{" "}
              <Link to="/register">Create an account</Link>
            </p>
          </form>
        </div>
      </div>
    </section>
  );
}

export default Login;
