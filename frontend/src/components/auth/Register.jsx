import React, { useState } from "react";
import authService from "../../services/authService";

const styles = `
  @import url('https://fonts.googleapis.com/css2?family=DM+Serif+Display&family=DM+Sans:ital,wght@0,400;0,500;1,400&display=swap');

  :root {
    --bg: #141414;
    --surface: #1e1e1e;
    --border: #2e2e2e;
    --border-focus: #e8c97e;
    --text-primary: #f0ece4;
    --text-muted: #7a7670;
    --accent: #e8c97e;
    --accent-hover: #f2d98c;
    --error-bg: #2a1515;
    --error-text: #f08080;
    --success-bg: #13221a;
    --success-text: #6ecf95;
    --radius: 6px;
    --transition: 200ms ease;
  }

  .rf-wrapper {
    min-height: 100vh;
    display: flex;
    align-items: center;
    justify-content: center;
    background-color: var(--bg);
    background-image:
      radial-gradient(ellipse 60% 50% at 70% 20%, rgba(232,201,126,0.06) 0%, transparent 70%),
      radial-gradient(ellipse 40% 40% at 20% 80%, rgba(232,201,126,0.04) 0%, transparent 70%);
    font-family: 'DM Sans', sans-serif;
    padding: 2rem;
  }

  .rf-card {
    background: var(--surface);
    border: 1px solid var(--border);
    border-radius: 12px;
    padding: 3rem 2.75rem;
    width: 100%;
    max-width: 420px;
    box-shadow: 0 8px 48px rgba(0,0,0,0.5);
  }

  .rf-eyebrow {
    font-size: 0.7rem;
    font-weight: 500;
    letter-spacing: 0.18em;
    text-transform: uppercase;
    color: var(--accent);
    margin: 0 0 0.6rem 0;
  }

  .rf-heading {
    font-family: 'DM Serif Display', serif;
    font-size: 2.25rem;
    font-weight: 400;
    color: var(--text-primary);
    margin: 0 0 2.25rem 0;
    line-height: 1.1;
    letter-spacing: -0.01em;
  }

  .rf-form {
    display: flex;
    flex-direction: column;
    gap: 1.5rem;
  }

  .rf-field {
    display: flex;
    flex-direction: column;
    gap: 0.5rem;
  }

  .rf-label {
    font-size: 0.8rem;
    font-weight: 500;
    letter-spacing: 0.04em;
    color: var(--text-muted);
    text-transform: uppercase;
  }

  .rf-input {
    background: var(--bg);
    border: 1px solid var(--border);
    border-radius: var(--radius);
    color: var(--text-primary);
    font-family: 'DM Sans', sans-serif;
    font-size: 1rem;
    padding: 0.75rem 1rem;
    transition: border-color var(--transition), box-shadow var(--transition);
    outline: none;
    width: 100%;
    box-sizing: border-box;
  }

  .rf-input::placeholder {
    color: var(--text-muted);
    opacity: 0.6;
  }

  .rf-input:focus {
    border-color: var(--border-focus);
    box-shadow: 0 0 0 3px rgba(232,201,126,0.12);
  }

  .rf-input:focus-visible {
    outline: 2px solid var(--accent);
    outline-offset: 2px;
  }

  .rf-divider {
    height: 1px;
    background: var(--border);
    margin: 0.25rem 0;
  }

  .rf-hint {
    font-size: 0.75rem;
    color: var(--text-muted);
    margin: -0.15rem 0 0 0;
    font-style: italic;
  }

  .rf-error {
    background: var(--error-bg);
    border: 1px solid rgba(240,128,128,0.25);
    border-radius: var(--radius);
    color: var(--error-text);
    font-size: 0.875rem;
    padding: 0.7rem 1rem;
    margin: 0;
  }

  .rf-success {
    background: var(--success-bg);
    border: 1px solid rgba(110,207,149,0.25);
    border-radius: var(--radius);
    color: var(--success-text);
    font-size: 0.875rem;
    padding: 0.7rem 1rem;
    margin: 0;
    display: flex;
    align-items: center;
    gap: 0.5rem;
  }

  .rf-button {
    background: var(--accent);
    border: none;
    border-radius: var(--radius);
    color: #141414;
    cursor: pointer;
    font-family: 'DM Sans', sans-serif;
    font-size: 0.95rem;
    font-weight: 500;
    letter-spacing: 0.03em;
    padding: 0.85rem 1.5rem;
    transition: background var(--transition), transform var(--transition), box-shadow var(--transition);
    margin-top: 0.5rem;
  }

  .rf-button:hover {
    background: var(--accent-hover);
    box-shadow: 0 4px 20px rgba(232,201,126,0.25);
  }

  .rf-button:active {
    transform: translateY(1px);
  }

  .rf-button:focus-visible {
    outline: 2px solid var(--accent);
    outline-offset: 3px;
  }

  .rf-button:disabled {
    opacity: 0.5;
    cursor: not-allowed;
    transform: none;
  }

  @media (prefers-reduced-motion: reduce) {
    .rf-input, .rf-button { transition: none; }
  }
`;

const Register = ({ onRegistered }) => {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (password !== confirmPassword) {
      setError("Passwords do not match.");
      return;
    }
    try {
      await authService.register(email, password);
      setSuccess("Account created! Taking you to login…");
      setError("");
      // Notify Home to switch to login after a short delay
      if (onRegistered) onRegistered();
    } catch (error) {
      setError(error.message || "Registration failed. Please try again.");
      setSuccess("");
    }
  };

  return (
    <>
      <style>{styles}</style>
      <div className="rf-wrapper">
        <div className="rf-card">
          <p className="rf-eyebrow" aria-hidden="true">Match Me</p>
          <h1 className="rf-heading">Create account</h1>

          <form
            onSubmit={handleSubmit}
            className="rf-form"
            aria-label="Registration form"
            noValidate
          >
            <div className="rf-field">
              <label htmlFor="reg-email" className="rf-label">Email</label>
              <input
                id="reg-email"
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                required
                className="rf-input"
                autoComplete="email"
                placeholder="you@example.com"
                aria-required="true"
                disabled={!!success}
              />
            </div>

            <div className="rf-divider" role="separator" aria-hidden="true" />

            <div className="rf-field">
              <label htmlFor="reg-password" className="rf-label">Password</label>
              <input
                id="reg-password"
                type="password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                required
                className="rf-input"
                autoComplete="new-password"
                placeholder="••••••••"
                aria-required="true"
                aria-describedby="reg-password-hint"
                disabled={!!success}
              />
              <p id="reg-password-hint" className="rf-hint">
                Choose a strong password you don't use elsewhere.
              </p>
            </div>

            <div className="rf-field">
              <label htmlFor="reg-confirm-password" className="rf-label">Confirm Password</label>
              <input
                id="reg-confirm-password"
                type="password"
                value={confirmPassword}
                onChange={(e) => setConfirmPassword(e.target.value)}
                required
                className="rf-input"
                autoComplete="new-password"
                placeholder="••••••••"
                aria-required="true"
                aria-describedby="reg-confirm-hint"
                disabled={!!success}
              />
              <p id="reg-confirm-hint" className="rf-hint">
                Must match the password above.
              </p>
            </div>

            {success && (
              <p className="rf-success" role="status" aria-live="polite">
                ✓ {success}
              </p>
            )}

            {error && (
              <p className="rf-error" role="alert" aria-live="assertive">
                {error}
              </p>
            )}

            <button type="submit" className="rf-button" disabled={!!success}>
              {success ? "Redirecting…" : "Create account"}
            </button>
          </form>
        </div>
      </div>
    </>
  );
};

export default Register;