import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import ConfigurationNotice from "../components/ConfigurationNotice.jsx";
import { isSupabaseConfigured } from "../lib/supabase.js";
import { registerUser } from "../services/authService.js";

function Register() {
  const navigate = useNavigate();
  const [fullName, setFullName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [error, setError] = useState("");
  const [message, setMessage] = useState("");
  const [submitting, setSubmitting] = useState(false);

  async function handleSubmit(event) {
    event.preventDefault();
    setError("");
    setMessage("");

    if (password !== confirmPassword) {
      setError("The passwords do not match.");
      return;
    }

    setSubmitting(true);
    try {
      const result = await registerUser({
        fullName,
        email: email.trim(),
        password,
      });

      if (result.session) {
        navigate("/products", { replace: true });
      } else {
        setMessage(
          "Your account request was accepted. Check your email to confirm the account before signing in.",
        );
      }
    } catch (registrationError) {
      setError(registrationError.message);
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <section className="container content-page auth-page">
      <p className="eyebrow">Join the store</p>
      <h1>Create an account</h1>
      <p className="intro">An account lets you keep a cart and view your orders.</p>
      {!isSupabaseConfigured && (
        <ConfigurationNotice>
          Registration is disabled until Supabase is configured. Preview mode
          does not create accounts.
        </ConfigurationNotice>
      )}
      {error && <p className="error-message" role="alert">{error}</p>}
      {message && <p className="success-message" role="status">{message}</p>}
      <form className="form-panel" onSubmit={handleSubmit}>
        <label htmlFor="register-name">Full name</label>
        <input
          id="register-name"
          type="text"
          autoComplete="name"
          required
          minLength="2"
          maxLength="100"
          value={fullName}
          onChange={(event) => setFullName(event.target.value)}
          disabled={!isSupabaseConfigured || submitting}
        />
        <label htmlFor="register-email">Email address</label>
        <input
          id="register-email"
          type="email"
          autoComplete="email"
          required
          maxLength="254"
          value={email}
          onChange={(event) => setEmail(event.target.value)}
          disabled={!isSupabaseConfigured || submitting}
        />
        <label htmlFor="register-password">Password</label>
        <input
          id="register-password"
          type="password"
          autoComplete="new-password"
          required
          minLength="8"
          value={password}
          onChange={(event) => setPassword(event.target.value)}
          disabled={!isSupabaseConfigured || submitting}
        />
        <label htmlFor="register-confirm-password">Confirm password</label>
        <input
          id="register-confirm-password"
          type="password"
          autoComplete="new-password"
          required
          minLength="8"
          value={confirmPassword}
          onChange={(event) => setConfirmPassword(event.target.value)}
          disabled={!isSupabaseConfigured || submitting}
        />
        <button
          className="button-link"
          type="submit"
          disabled={!isSupabaseConfigured || submitting}
        >
          {submitting ? "Creating account…" : "Create account"}
        </button>
        <p className="form-footnote">
          Already registered? <Link to="/login">Sign in</Link>
        </p>
      </form>
    </section>
  );
}

export default Register;
