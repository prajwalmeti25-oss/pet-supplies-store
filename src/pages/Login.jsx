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
    <section className="container content-page auth-page">
      <p className="eyebrow">Welcome back</p>
      <h1>Sign in</h1>
      <p className="intro">Sign in to manage your cart and view your orders.</p>
      {!isSupabaseConfigured && (
        <ConfigurationNotice>
          Authentication is unavailable until Supabase is configured. No
          account will be created in preview mode.
        </ConfigurationNotice>
      )}
      {error && <p className="error-message" role="alert">{error}</p>}
      <form className="form-panel" onSubmit={handleSubmit}>
        <label htmlFor="login-email">Email address</label>
        <input
          id="login-email"
          type="email"
          autoComplete="email"
          required
          maxLength="254"
          value={email}
          onChange={(event) => setEmail(event.target.value)}
          disabled={!isSupabaseConfigured || submitting}
        />
        <label htmlFor="login-password">Password</label>
        <input
          id="login-password"
          type="password"
          autoComplete="current-password"
          required
          value={password}
          onChange={(event) => setPassword(event.target.value)}
          disabled={!isSupabaseConfigured || submitting}
        />
        <button
          className="button-link"
          type="submit"
          disabled={!isSupabaseConfigured || submitting}
        >
          {submitting ? "Signing in…" : "Sign in"}
        </button>
        <p className="form-footnote">
          New to Paw &amp; Pantry? <Link to="/register">Create an account</Link>
        </p>
      </form>
    </section>
  );
}

export default Login;
