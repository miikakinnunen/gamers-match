import React, { useState } from "react";
import { useNavigate } from "react-router-dom";

import "../../css/Home.css";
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

  .lf-wrapper {
    min-height: 100vh;
    display: flex;
    align-items: center;
    justify-content: center;
    background-color: var(--bg);
    background-image:
      radial-gradient(ellipse 60% 50% at 30% 20%, rgba(232,201,126,0.06) 0%, transparent 70%),
      radial-gradient(ellipse 40% 40% at 80% 80%, rgba(232,201,126,0.04) 0%, transparent 70%);
    font-family: 'DM Sans', sans-serif;
    padding: 2rem;
  }

  .lf-card {
    background: var(--surface);
    border: 1px solid var(--border);
    border-radius: 12px;
    padding: 3rem 2.75rem;
    width: 100%;
    max-width: 420px;
    box-shadow: 0 8px 48px rgba(0,0,0,0.5);
  }

  .lf-eyebrow {
    font-family: 'DM Sans', sans-serif;
    font-size: 0.7rem;
    font-weight: 500;
    letter-spacing: 0.18em;
    text-transform: uppercase;
    color: var(--accent);
    margin: 0 0 0.6rem 0;
  }

  .lf-heading {
    font-family: 'DM Serif Display', serif;
    font-size: 2.25rem;
    font-weight: 400;
    color: var(--text-primary);
    margin: 0 0 2.25rem 0;
    line-height: 1.1;
    letter-spacing: -0.01em;
  }

  .lf-form {
    display: flex;
    flex-direction: column;
    gap: 1.5rem;
  }

  .lf-field {
    display: flex;
    flex-direction: column;
    gap: 0.5rem;
  }

  .lf-label {
    font-size: 0.8rem;
    font-weight: 500;
    letter-spacing: 0.04em;
    color: var(--text-muted);
    text-transform: uppercase;
  }

  .lf-input {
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

  .lf-input::placeholder {
    color: var(--text-muted);
    opacity: 0.6;
  }

  .lf-input:focus {
    border-color: var(--border-focus);
    box-shadow: 0 0 0 3px rgba(232,201,126,0.12);
  }

  .lf-input:focus-visible {
    outline: 2px solid var(--accent);
    outline-offset: 2px;
  }

  .lf-error {
    background: var(--error-bg);
    border: 1px solid rgba(240,128,128,0.25);
    border-radius: var(--radius);
    color: var(--error-text);
    font-size: 0.875rem;
    padding: 0.7rem 1rem;
    margin: 0;
    role: "alert";
  }

  .lf-success {
    background: var(--success-bg);
    border: 1px solid rgba(110,207,149,0.25);
    border-radius: var(--radius);
    color: var(--success-text);
    font-size: 0.875rem;
    padding: 0.7rem 1rem;
    margin: 0;
  }

  .lf-button {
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

  .lf-button:hover {
    background: var(--accent-hover);
    box-shadow: 0 4px 20px rgba(232,201,126,0.25);
  }

  .lf-button:active {
    transform: translateY(1px);
  }

  .lf-button:focus-visible {
    outline: 2px solid var(--accent);
    outline-offset: 3px;
  }

  @media (prefers-reduced-motion: reduce) {
    .lf-input, .lf-button {
      transition: none;
    }
  }
`;

const Login = () => {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  const navigate = useNavigate();

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      await authService.login(email, password);
      setSuccess("Login successful! Redirecting to profile...");
      setError('');
      setTimeout(() => {
        navigate("/profile");
      }, 1000);
    } catch (error) {
      setError(error.message || "Login failed. Please check your credentials and try again.");
      setSuccess('');
    }
  };


  return (
    <>
      <style>{styles}</style>
      <div className="lf-wrapper">
        <div className="lf-card">
          <p className="lf-eyebrow" aria-hidden="true">Match Me</p>
          <h1 className="lf-heading">Welcome back</h1>

          <form
            onSubmit={handleSubmit}
            className="lf-form"
            aria-label="Login form"
            noValidate
          >
            <div className="lf-field">
              <label htmlFor="login-email" className="lf-label">
                Email
              </label>
              <input
                id="login-email"
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                required
                className="lf-input"
                autoComplete="email"
                placeholder="you@example.com"
                aria-required="true"
              />
            </div>

            <div className="lf-field">
              <label htmlFor="login-password" className="lf-label">
                Password
              </label>
              <input
                id="login-password"
                type="password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                required
                className="lf-input"
                autoComplete="current-password"
                placeholder="••••••••"
                aria-required="true"
              />
            </div>

            {success && (
              <p className="lf-success" role="status" aria-live="polite">
                {success}
              </p>
            )}

            {error && (
              <p className="lf-error" role="alert" aria-live="assertive">
                {error}
              </p>
            )}

            <button type="submit" className="lf-button">
              Login
            </button>
          </form>
        </div>
      </div>
    </>
  );
}

export default Login;



