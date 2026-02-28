import React, { useEffect, useState } from 'react';
import CityPicker from './CityPicker';
import "../../css/Profile.css";

const styles = `
  @import url('https://fonts.googleapis.com/css2?family=DM+Serif+Display&family=DM+Sans:ital,wght@0,400;0,500;1,400&display=swap');

  :root {
    --bg: #141414;
    --surface: #1e1e1e;
    --border: #2e2e2e;
    --border-focus: #e8c97e;
    --text-primary: #f0ece4;
    --text-muted: #7a7670;
    --text-value: #c8c4bc;
    --accent: #e8c97e;
    --accent-hover: #f2d98c;
    --error-bg: #2a1515;
    --error-text: #f08080;
    --radius: 6px;
    --transition: 200ms ease;
  }

  .sf-wrapper {
    min-height: 100vh;
    display: flex;
    align-items: center;
    justify-content: center;
    background-color: var(--bg);
    background-image:
      radial-gradient(ellipse 55% 45% at 15% 25%, rgba(232,201,126,0.05) 0%, transparent 70%),
      radial-gradient(ellipse 45% 35% at 85% 75%, rgba(232,201,126,0.04) 0%, transparent 70%);
    font-family: 'DM Sans', sans-serif;
    padding: 2rem 1.5rem;
  }

  .sf-container {
    width: 100%;
    max-width: 480px;
    display: flex;
    flex-direction: column;
    gap: 1.75rem;
  }

  /* ── Step progress indicator ── */
  .sf-progress {
    display: flex;
    align-items: center;
    gap: 0;
  }

  .sf-progress-step {
    display: flex;
    align-items: center;
    flex: 1;
  }

  .sf-progress-dot {
    width: 28px;
    height: 28px;
    border-radius: 50%;
    border: 1.5px solid var(--border);
    background: var(--surface);
    color: var(--text-muted);
    font-size: 0.7rem;
    font-weight: 500;
    display: flex;
    align-items: center;
    justify-content: center;
    flex-shrink: 0;
    transition: border-color var(--transition), background var(--transition), color var(--transition);
  }

  .sf-progress-dot.active {
    border-color: var(--accent);
    background: rgba(232,201,126,0.12);
    color: var(--accent);
  }

  .sf-progress-dot.done {
    border-color: var(--accent);
    background: var(--accent);
    color: #141414;
  }

  .sf-progress-line {
    flex: 1;
    height: 1px;
    background: var(--border);
    transition: background var(--transition);
  }

  .sf-progress-line.done {
    background: var(--accent);
  }

  /* ── Card ── */
  .sf-card {
    background: var(--surface);
    border: 1px solid var(--border);
    border-radius: 12px;
    overflow: hidden;
    box-shadow: 0 8px 48px rgba(0,0,0,0.5);
  }

  /* ── Card header ── */
  .sf-card-header {
    padding: 1.75rem 1.75rem 1.5rem;
    border-bottom: 1px solid var(--border);
  }

  .sf-eyebrow {
    font-size: 0.7rem;
    font-weight: 500;
    letter-spacing: 0.18em;
    text-transform: uppercase;
    color: var(--accent);
    margin: 0 0 0.5rem 0;
  }

  .sf-title {
    font-family: 'DM Serif Display', serif;
    font-size: 1.6rem;
    font-weight: 400;
    color: var(--text-primary);
    margin: 0;
    line-height: 1.2;
    letter-spacing: -0.01em;
  }

  /* ── Fields ── */
  .sf-fields {
    display: flex;
    flex-direction: column;
  }

  .sf-field {
    display: flex;
    flex-direction: column;
    gap: 0.45rem;
    padding: 1rem 1.75rem;
    border-bottom: 1px solid var(--border);
  }

  .sf-field:last-of-type {
    border-bottom: none;
  }

  .sf-field-row {
    flex-direction: row;
    align-items: center;
    justify-content: space-between;
  }

  .sf-label {
    font-size: 0.75rem;
    font-weight: 500;
    letter-spacing: 0.08em;
    color: var(--text-muted);
    text-transform: uppercase;
  }

  .sf-static-value {
    font-size: 0.95rem;
    color: var(--text-value);
  }

  .sf-input {
    background: var(--bg);
    border: 1px solid var(--border);
    border-radius: var(--radius);
    color: var(--text-primary);
    font-family: 'DM Sans', sans-serif;
    font-size: 0.95rem;
    padding: 0.65rem 0.9rem;
    transition: border-color var(--transition), box-shadow var(--transition);
    outline: none;
    width: 100%;
    box-sizing: border-box;
  }

  .sf-input::placeholder {
    color: var(--text-muted);
    opacity: 0.6;
  }

  .sf-input:focus {
    border-color: var(--border-focus);
    box-shadow: 0 0 0 3px rgba(232,201,126,0.12);
  }

  .sf-input:focus-visible {
    outline: 2px solid var(--accent);
    outline-offset: 2px;
  }

  .sf-textarea {
    background: var(--bg);
    border: 1px solid var(--border);
    border-radius: var(--radius);
    color: var(--text-primary);
    font-family: 'DM Sans', sans-serif;
    font-size: 0.95rem;
    padding: 0.65rem 0.9rem;
    transition: border-color var(--transition), box-shadow var(--transition);
    outline: none;
    width: 100%;
    box-sizing: border-box;
    resize: vertical;
    min-height: 110px;
    line-height: 1.5;
  }

  .sf-textarea::placeholder {
    color: var(--text-muted);
    opacity: 0.6;
  }

  .sf-textarea:focus {
    border-color: var(--border-focus);
    box-shadow: 0 0 0 3px rgba(232,201,126,0.12);
  }

  .sf-textarea:focus-visible {
    outline: 2px solid var(--accent);
    outline-offset: 2px;
  }

  /* Toggle */
  .sf-toggle {
    position: relative;
    display: inline-flex;
    width: 42px;
    height: 24px;
    flex-shrink: 0;
  }

  .sf-toggle input {
    opacity: 0;
    width: 0;
    height: 0;
    position: absolute;
  }

  .sf-toggle-track {
    position: absolute;
    inset: 0;
    background: var(--border);
    border-radius: 999px;
    transition: background var(--transition);
    cursor: pointer;
  }

  .sf-toggle-track::after {
    content: '';
    position: absolute;
    left: 3px;
    top: 3px;
    width: 18px;
    height: 18px;
    background: var(--text-muted);
    border-radius: 50%;
    transition: transform var(--transition), background var(--transition);
  }

  .sf-toggle input:checked + .sf-toggle-track {
    background: rgba(232,201,126,0.2);
    border: 1px solid var(--accent);
  }

  .sf-toggle input:checked + .sf-toggle-track::after {
    transform: translateX(18px);
    background: var(--accent);
  }

  .sf-toggle input:focus-visible + .sf-toggle-track {
    outline: 2px solid var(--accent);
    outline-offset: 2px;
  }

  /* ── Error ── */
  .sf-error {
    background: var(--error-bg);
    border: 1px solid rgba(240,128,128,0.25);
    border-radius: var(--radius);
    color: var(--error-text);
    font-size: 0.875rem;
    padding: 0.7rem 1rem;
    margin: 0 1.75rem;
  }

  /* ── Footer / nav buttons ── */
  .sf-footer {
    display: flex;
    align-items: center;
    justify-content: space-between;
    padding: 1.25rem 1.75rem;
    border-top: 1px solid var(--border);
    gap: 0.75rem;
  }

  .sf-footer-right {
    display: flex;
    gap: 0.75rem;
    margin-left: auto;
  }

  .sf-btn {
    border: none;
    border-radius: var(--radius);
    cursor: pointer;
    font-family: 'DM Sans', sans-serif;
    font-size: 0.9rem;
    font-weight: 500;
    letter-spacing: 0.03em;
    padding: 0.7rem 1.35rem;
    transition: background var(--transition), box-shadow var(--transition), transform var(--transition);
  }

  .sf-btn:active {
    transform: translateY(1px);
  }

  .sf-btn:focus-visible {
    outline: 2px solid var(--accent);
    outline-offset: 3px;
  }

  .sf-btn-primary {
    background: var(--accent);
    color: #141414;
  }

  .sf-btn-primary:hover {
    background: var(--accent-hover);
    box-shadow: 0 4px 20px rgba(232,201,126,0.25);
  }

  .sf-btn-secondary {
    background: transparent;
    color: var(--text-muted);
    border: 1px solid var(--border);
  }

  .sf-btn-secondary:hover {
    border-color: var(--text-muted);
    color: var(--text-primary);
  }

  @media (prefers-reduced-motion: reduce) {
    .sf-input, .sf-textarea, .sf-btn,
    .sf-toggle-track, .sf-toggle-track::after,
    .sf-progress-dot, .sf-progress-line {
      transition: none;
    }
  }
`;

const TOTAL_STEPS = 4;


  const fieldId = (name) => `sf-field-${name}`;


const StepForm = ({ formData, fields, handleInputChange, nextStep, prevStep, step, desc, handleCityChange }) => {
  const [error, setError] = useState('');

  const validateFields = () => {
    const isLocalOrOnlineStep = fields.some((field) => field.name === 'local' || field.name === 'online');

    for (let field of fields) {
      if (field.required && !formData[field.name]) {
        return { valid: false, errorMessage: 'Please fill in all required fields.' };
      }
    }

    if (isLocalOrOnlineStep && !formData.local && !formData.online) {
      return { valid: false, errorMessage: 'Please select either "Looking for local groups?" or "Interested in online gaming?".' };
    }

    return { valid: true };
  };

  const handleNextStep = () => {
    const { valid, errorMessage } = validateFields();
    if (valid) {
      setError(''); // Clear any previous errors
      nextStep(); // Proceed to the next step
    } else {
      setError(errorMessage); // Set the error message returned from validateFields
    }
  };

  useEffect(() => {
    const handleKeyDown = (e) => {
      if (e.key === 'Enter') {
        e.preventDefault();
        handleNextStep();
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => {
      window.removeEventListener('keydown', handleKeyDown);
    };
  }, [nextStep]);





  return (
    <>
      <style>{styles}</style>
      <div className="sf-wrapper">
        <div className="sf-container">

          {/* ── Step progress ── */}
          <nav aria-label="Form progress">
            <ol className="sf-progress" style={{ listStyle: 'none', margin: 0, padding: 0 }}>
              {Array.from({ length: TOTAL_STEPS }, (_, i) => {
                const n = i + 1;
                const isDone = n < step;
                const isActive = n === step;
                return (
                  <li key={n} className="sf-progress-step">
                    <div
                      className={`sf-progress-dot ${isDone ? 'done' : ''} ${isActive ? 'active' : ''}`}
                      aria-current={isActive ? 'step' : undefined}
                      aria-label={`Step ${n}${isDone ? ', completed' : isActive ? ', current' : ''}`}
                    >
                      {isDone ? '✓' : n}
                    </div>
                    {n < TOTAL_STEPS && (
                      <div className={`sf-progress-line ${isDone ? 'done' : ''}`} aria-hidden="true" />
                    )}
                  </li>
                );
              })}
            </ol>
          </nav>

          {/* ── Card ── */}
          <div className="sf-card">
            <div className="sf-card-header">
              <p className="sf-eyebrow" aria-hidden="true">Step {step} of {TOTAL_STEPS}</p>
              <h1 className="sf-title">{desc}</h1>
            </div>

            <div className="sf-fields" role="group" aria-label={desc}>
              {fields.map((field, index) => {
                const id = fieldId(field.name ?? `field-${index}`);
                const isCheckbox = field.type === 'checkbox';

                return (
                  <div
                    key={index}
                    className={`sf-field${isCheckbox ? ' sf-field-row' : ''}`}
                  >
                    <label htmlFor={id} className="sf-label">
                      {field.label}
                    </label>

                    {field.type === 'city' ? (
                      <CityPicker
                        id={id}
                        onCitySelect={handleCityChange}
                      />
                    ) : field.type === 'email' ? (
                      <span id={id} className="sf-static-value" aria-readonly="true">
                        {formData.email}
                      </span>
                    ) : field.type === 'textarea' ? (
                      <textarea
                        id={id}
                        className="sf-textarea"
                        name={field.name}
                        value={formData[field.name]}
                        onChange={handleInputChange}
                        required={field.required}
                        aria-required={field.required || undefined}
                        placeholder="Write a short bio…"
                      />
                    ) : isCheckbox ? (
                      <label className="sf-toggle" aria-label={field.label}>
                        <input
                          id={id}
                          type="checkbox"
                          name={field.name}
                          checked={formData[field.name]}
                          onChange={handleInputChange}
                        />
                        <span className="sf-toggle-track" aria-hidden="true" />
                      </label>
                    ) : (
                      <input
                        id={id}
                        className="sf-input"
                        type={field.type}
                        name={field.name}
                        value={formData[field.name]}
                        onChange={handleInputChange}
                        required={field.required}
                        aria-required={field.required || undefined}
                        maxLength={field.name === 'username' ? 25 : undefined}
                      />
                    )}
                  </div>
                );
              })}
            </div>

            {error && (
              <p className="sf-error" role="alert" aria-live="assertive">
                {error}
              </p>
            )}

            <div className="sf-footer">
              {prevStep && (
                <button
                  type="button"
                  onClick={prevStep}
                  className="sf-btn sf-btn-secondary"
                  aria-label="Go to previous step"
                >
                  ← Previous
                </button>
              )}
              <div className="sf-footer-right">
                <button
                  type="button"
                  onClick={handleNextStep}
                  className="sf-btn sf-btn-primary"
                  aria-label={step === TOTAL_STEPS ? 'Submit form' : 'Go to next step'}
                >
                  {step === TOTAL_STEPS ? 'Submit →' : 'Next →'}
                </button>
              </div>
            </div>
          </div>

        </div>
      </div>
    </>
  );
}

export default StepForm;
