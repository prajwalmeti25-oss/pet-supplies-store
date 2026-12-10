import { useState } from "react";
import ConfigurationNotice from "../components/ConfigurationNotice.jsx";
import { useAuth } from "../context/AuthContext.jsx";
import { isSupabaseConfigured } from "../lib/supabase.js";
import { submitContactMessage } from "../services/contactService.js";

const initialMessage = {
  name: "",
  email: "",
  subject: "",
  message: "",
};

function Contact() {
  const { user } = useAuth();
  const [formData, setFormData] = useState(initialMessage);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  function updateField(event) {
    setFormData({
      ...formData,
      [event.target.name]: event.target.value,
    });
  }

  async function handleSubmit(event) {
    event.preventDefault();
    setSubmitting(true);
    setError("");
    setSuccess("");

    try {
      await submitContactMessage(formData, user?.id);
      setFormData(initialMessage);
      setSuccess("Your message was saved. Thank you for getting in touch.");
    } catch (submitError) {
      setError(submitError.message);
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <section className="container content-page contact-page">
      <p className="eyebrow">Get in touch</p>
      <h1>Contact us</h1>
      <p className="intro">
        Send a question or share feedback about the store.
      </p>
      {!isSupabaseConfigured && (
        <ConfigurationNotice>
          The contact form is disabled until Supabase is configured. Messages
          will not be stored in preview mode.
        </ConfigurationNotice>
      )}
      {error && <p className="error-message" role="alert">{error}</p>}
      {success && <p className="success-message" role="status">{success}</p>}
      <form className="form-panel" onSubmit={handleSubmit}>
        <label htmlFor="contact-name">Your name</label>
        <input
          id="contact-name"
          name="name"
          type="text"
          autoComplete="name"
          required
          minLength="2"
          maxLength="100"
          value={formData.name}
          onChange={updateField}
          disabled={!isSupabaseConfigured || submitting}
        />
        <label htmlFor="contact-email">Email address</label>
        <input
          id="contact-email"
          name="email"
          type="email"
          autoComplete="email"
          required
          maxLength="254"
          value={formData.email}
          onChange={updateField}
          disabled={!isSupabaseConfigured || submitting}
        />
        <label htmlFor="contact-subject">Subject</label>
        <input
          id="contact-subject"
          name="subject"
          type="text"
          required
          minLength="3"
          maxLength="120"
          value={formData.subject}
          onChange={updateField}
          disabled={!isSupabaseConfigured || submitting}
        />
        <label htmlFor="contact-message">Message</label>
        <textarea
          id="contact-message"
          name="message"
          required
          minLength="10"
          maxLength="3000"
          rows="6"
          value={formData.message}
          onChange={updateField}
          disabled={!isSupabaseConfigured || submitting}
        />
        <button
          className="button-link"
          type="submit"
          disabled={!isSupabaseConfigured || submitting}
        >
          {submitting ? "Sending…" : "Send message"}
        </button>
      </form>
    </section>
  );
}

export default Contact;
