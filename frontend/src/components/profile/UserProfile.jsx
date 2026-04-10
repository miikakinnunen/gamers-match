//show user's profile if it's completed
import React, { useState } from 'react';
import { useProfile } from "./ProfileContext";
import Logout from "../auth/Logout";
import Avatar from '../Avatar';
import UploadProfilePictureButton from './UploadProfilePictureButton';
import profileSetupService from '../../services/profileSetupService';
import locationService from '../../services/locationService';
import CityPicker from './CityPicker';
import { useMatches } from '../matches/MatchesContext';


const styles = `
  @import url('https://fonts.googleapis.com/css2?family=DM+Serif+Display&family=DM+Sans:ital,wght@0,400;0,500;1,400&display=swap');

  :root {
    --bg: #141414;
    --surface: #1e1e1e;
    --surface-raised: #242424;
    --border: #2e2e2e;
    --border-focus: #e8c97e;
    --text-primary: #f0ece4;
    --text-muted: #7a7670;
    --text-value: #c8c4bc;
    --accent: #e8c97e;
    --accent-hover: #f2d98c;
    --danger: #c0504a;
    --danger-hover: #d45f59;
    --error-bg: #2a1515;
    --error-text: #f08080;
    --success-bg: #13221a;
    --success-text: #6ecf95;
    --radius: 6px;
    --transition: 200ms ease;
  }

  .pf-wrapper {
    min-height: 100vh;
    background-color: var(--bg);
    background-image:
      radial-gradient(ellipse 50% 40% at 80% 10%, rgba(232,201,126,0.05) 0%, transparent 70%),
      radial-gradient(ellipse 40% 30% at 10% 90%, rgba(232,201,126,0.03) 0%, transparent 70%);
    font-family: 'DM Sans', sans-serif;
    color: var(--text-primary);
    padding: 3rem 1.5rem;
    display: flex;
    justify-content: center;
  }

  .pf-container {
    width: 100%;
    max-width: 600px;
    display: flex;
    flex-direction: column;
    gap: 2rem;
  }

  /* ── Header ── */
  .pf-header {
    display: flex;
    flex-direction: column;
    align-items: center;
    gap: 1.25rem;
    padding-bottom: 2rem;
    border-bottom: 1px solid var(--border);
  }

  .pf-eyebrow {
    font-size: 0.7rem;
    font-weight: 500;
    letter-spacing: 0.18em;
    text-transform: uppercase;
    color: var(--accent);
    margin: 0;
    align-self: flex-start;
  }
  
  .pf-eyebrow span {
    color: var(--accent);
  }

  .pf-avatar-ring {
    border-radius: 50%;
    padding: 3px;
    background: linear-gradient(135deg, var(--accent) 0%, transparent 60%);
  }

  .pf-heading {
    font-family: 'DM Serif Display', serif;
    font-size: 2rem;
    font-weight: 400;
    color: var(--text-primary);
    margin: 0;
    letter-spacing: -0.01em;
    text-align: center;
  }

  /* ── Picture action buttons ── */
  .pf-pic-actions {
    display: flex;
    gap: 0.75rem;
    flex-wrap: wrap;
    justify-content: center;
  }

  /* ── Card ── */
  .pf-card {
    background: var(--surface);
    border: 1px solid var(--border);
    border-radius: 12px;
    overflow: hidden;
  }

  /* ── View mode ── */
  .pf-view-grid {
    display: grid;
    grid-template-columns: 1fr 1fr;
    gap: 0;
  }

  .pf-view-item {
    padding: 1rem 1.5rem;
    border-bottom: 1px solid var(--border);
    border-right: 1px solid var(--border);
  }

  .pf-view-item:nth-child(even) {
    border-right: none;
  }

  .pf-view-item.pf-full-width {
    grid-column: 1 / -1;
    border-right: none;
  }

  .pf-view-item:nth-last-child(-n+2):not(.pf-full-width),
  .pf-view-item:last-child {
    border-bottom: none;
  }

  .pf-view-label {
    font-size: 0.7rem;
    font-weight: 500;
    letter-spacing: 0.1em;
    text-transform: uppercase;
    color: var(--text-muted);
    margin: 0 0 0.3rem 0;
    display: block;
  }

  .pf-view-value {
    font-size: 0.95rem;
    color: var(--text-value);
    margin: 0;
    line-height: 1.5;
    word-break: break-word;
  }

  .pf-badge {
    display: inline-block;
    font-size: 0.75rem;
    font-weight: 500;
    padding: 0.2rem 0.6rem;
    border-radius: 999px;
    letter-spacing: 0.03em;
  }

  .pf-badge-yes {
    background: rgba(110,207,149,0.12);
    color: var(--success-text);
    border: 1px solid rgba(110,207,149,0.2);
  }

  .pf-badge-no {
    background: rgba(122,118,112,0.12);
    color: var(--text-muted);
    border: 1px solid rgba(122,118,112,0.2);
  }

  /* ── Edit mode ── */
  .pf-edit-form {
    display: flex;
    flex-direction: column;
    gap: 0;
  }

  .pf-field {
    display: flex;
    flex-direction: column;
    gap: 0.45rem;
    padding: 1rem 1.5rem;
    border-bottom: 1px solid var(--border);
  }

  .pf-field:last-child {
    border-bottom: none;
  }

  .pf-field-row {
    flex-direction: row;
    align-items: center;
    justify-content: space-between;
  }

  .pf-label {
    font-size: 0.75rem;
    font-weight: 500;
    letter-spacing: 0.08em;
    color: var(--text-muted);
    text-transform: uppercase;
  }

  .pf-input {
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

  .pf-input:focus {
    border-color: var(--border-focus);
    box-shadow: 0 0 0 3px rgba(232,201,126,0.12);
  }

  .pf-input:focus-visible {
    outline: 2px solid var(--accent);
    outline-offset: 2px;
  }

  .pf-input:disabled {
    opacity: 0.45;
    cursor: not-allowed;
  }

  .pf-textarea {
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
    min-height: 100px;
    line-height: 1.5;
  }

  .pf-textarea:focus {
    border-color: var(--border-focus);
    box-shadow: 0 0 0 3px rgba(232,201,126,0.12);
  }

  .pf-textarea:focus-visible {
    outline: 2px solid var(--accent);
    outline-offset: 2px;
  }

  /* Toggle */
  .pf-toggle {
    position: relative;
    display: inline-flex;
    width: 42px;
    height: 24px;
    flex-shrink: 0;
  }

  .pf-toggle input {
    opacity: 0;
    width: 0;
    height: 0;
    position: absolute;
  }

  .pf-toggle-track {
    position: absolute;
    inset: 0;
    background: var(--border);
    border-radius: 999px;
    transition: background var(--transition);
    cursor: pointer;
  }

  .pf-toggle-track::after {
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

  .pf-toggle input:checked + .pf-toggle-track {
    background: rgba(232,201,126,0.25);
    border: 1px solid var(--accent);
  }

  .pf-toggle input:checked + .pf-toggle-track::after {
    transform: translateX(18px);
    background: var(--accent);
  }

  .pf-toggle input:focus-visible + .pf-toggle-track {
    outline: 2px solid var(--accent);
    outline-offset: 2px;
  }

  /* ── Actions ── */
  .pf-actions {
    display: flex;
    gap: 0.75rem;
    flex-wrap: wrap;
  }

  /* ── Buttons ── */
  .pf-btn {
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

  .pf-btn:active { transform: translateY(1px); }

  .pf-btn:focus-visible {
    outline: 2px solid var(--accent);
    outline-offset: 3px;
  }

  .pf-btn-primary {
    background: var(--accent);
    color: #141414;
  }

  .pf-btn-primary:hover {
    background: var(--accent-hover);
    box-shadow: 0 4px 20px rgba(232,201,126,0.25);
  }

  .pf-btn-secondary {
    background: transparent;
    color: var(--text-muted);
    border: 1px solid var(--border);
  }

  .pf-btn-secondary:hover {
    border-color: var(--text-muted);
    color: var(--text-primary);
  }

  .pf-btn-danger {
    background: transparent;
    color: var(--danger);
    border: 1px solid rgba(192,80,74,0.35);
  }

  .pf-btn-danger:hover {
    background: rgba(192,80,74,0.1);
    border-color: var(--danger);
  }

  /* ── Logout ── */
  .pf-footer {
    display: flex;
    justify-content: center;
    padding-top: 0.5rem;
  }

  .pf-field-hint {
    font-size: 0.72rem;
    color: var(--text-muted);
    font-style: italic;
    margin: 0;
  }

  @media (max-width: 480px) {
    .pf-view-grid { grid-template-columns: 1fr; }
    .pf-view-item { border-right: none; }
    .pf-view-item.pf-full-width { grid-column: 1; }
  }

  @media (prefers-reduced-motion: reduce) {
    .pf-input, .pf-textarea, .pf-btn, .pf-toggle-track, .pf-toggle-track::after {
      transition: none;
    }
  }
`;

const UserProfile = () => {
  const { profile, fetchProfile } = useProfile();
  const { clearMatches } = useMatches();
  const [isEditing, setIsEditing] = useState(false);
  const [formData, setFormData] = useState({
    email: profile.email ?? '',
    username: profile.username ?? '',
    languages: profile.languages ?? '',
    city: profile.city ?? '',
    aboutme: profile.aboutme ?? '',
    local: profile.local ?? false,
    online: profile.online ?? false,
    interests: profile.interests ?? '',
    radius: profile.radius ?? 0,
  });

  const handleInputChange = (e) => {
    const { name, value, type, checked } = e.target;
    setFormData({ ...formData, [name]: type === 'checkbox' ? checked : value });
  };

  const handleCitySelect = (city) => {
    setFormData((prevData) => ({ ...prevData, city }));
  };

  const toggleEdit = () => setIsEditing(!isEditing);

  const handleRemoveProfilePicture = async () => {
    try {
      await profileSetupService.removeProfilePicture();
      await fetchProfile();
    } catch (error) {
      console.error('Error removing profile picture:', error);
      alert('There was an error removing your profile picture.');
    }
  };

  const handleSave = async () => {
    try {
      await locationService.sendCityLocation(formData.city);
      const payloadData = { ...formData, radius: parseInt(formData.radius) };
      await profileSetupService.setupProfile(payloadData);
      clearMatches();
      await fetchProfile();
      setIsEditing(false);
    } catch (error) {
      console.error('Error saving profile:', error);
      alert('There was an error saving your profile.');
    }
  };

  const handleSetLocation = async () => {
    if (navigator.geolocation) {
      navigator.geolocation.getCurrentPosition(
        async (position) => {
          const location = {
            latitude: position.coords.latitude,
            longitude: position.coords.longitude,
          };
          try {
            await locationService.sendLocation(location);
            clearMatches();
          } catch (error) {
            console.error('Error updating location:', error);
            alert('Error updating your location.');
          }
        },
        (error) => {
          console.error(error);
          alert("Error getting geolocation using city instead.\nMake sure website is protected with https.");
        }
      );
    } else {
      alert('Geolocation is not supported by this browser.');
    }
  };

  return (
    <>
      <style>{styles}</style>
      <main className="pf-wrapper">
        <div className="pf-container">

          {/* ── Header ── */}
          <header className="pf-header">
            <div className="pf-eyebrow" aria-hidden="true">
              Gamers<span>Match</span>
            </div>
            <div className="pf-avatar-ring">
              <Avatar src={profile.profile_pic} size={120} />
            </div>
            <h1 className="pf-heading">
              {profile.username ? profile.username : "Your Profile"}
            </h1>

            {isEditing && (
              <div className="pf-pic-actions" role="group" aria-label="Profile picture actions">
                <UploadProfilePictureButton />
                <button
                  type="button"
                  onClick={handleRemoveProfilePicture}
                  className="pf-btn pf-btn-danger"
                >
                  Remove photo
                </button>
              </div>
            )}
          </header>

          {/* ── Main card ── */}
          <div className="pf-card">
            {isEditing ? (

              /* ── Edit mode ── */
              <div className="pf-edit-form" role="form" aria-label="Edit profile">

                <div className="pf-field">
                  <label htmlFor="pf-email" className="pf-label">Email</label>
                  <input
                    id="pf-email"
                    className="pf-input"
                    type="email"
                    name="email"
                    value={formData.email}
                    onChange={handleInputChange}
                    required
                    disabled
                    aria-disabled="true"
                    autoComplete="email"
                  />
                  <p className="pf-field-hint">Email cannot be changed.</p>
                </div>

                <div className="pf-field">
                  <label htmlFor="pf-username" className="pf-label">Username</label>
                  <input
                    id="pf-username"
                    className="pf-input"
                    type="text"
                    name="username"
                    value={formData.username}
                    onChange={handleInputChange}
                    maxLength={25}
                    required
                    aria-required="true"
                    autoComplete="username"
                  />
                </div>

                <div className="pf-field">
                  <label htmlFor="pf-languages" className="pf-label">Languages</label>
                  <input
                    id="pf-languages"
                    className="pf-input"
                    type="text"
                    name="languages"
                    value={formData.languages}
                    onChange={handleInputChange}
                    required
                    aria-required="true"
                    placeholder="e.g. English, Spanish"
                  />
                </div>

                <div className="pf-field">
                  <label htmlFor="pf-city" className="pf-label">City</label>
                  <CityPicker
                    id="pf-city"
                    onCitySelect={handleCitySelect}
                    defaultCity={formData.city}
                  />
                </div>

                <div className="pf-field">
                  <label htmlFor="pf-aboutme" className="pf-label">About Me</label>
                  <textarea
                    id="pf-aboutme"
                    className="pf-textarea"
                    name="aboutme"
                    value={formData.aboutme}
                    onChange={handleInputChange}
                    required
                    aria-required="true"
                    placeholder="Tell others a bit about yourself…"
                  />
                </div>

                <div className="pf-field pf-field-row">
                  <label htmlFor="pf-local" className="pf-label">Looking for local groups</label>
                  <label className="pf-toggle" aria-label="Looking for local groups">
                    <input
                      id="pf-local"
                      type="checkbox"
                      name="local"
                      checked={formData.local}
                      onChange={handleInputChange}
                    />
                    <span className="pf-toggle-track" aria-hidden="true" />
                  </label>
                </div>

                <div className="pf-field pf-field-row">
                  <label htmlFor="pf-online" className="pf-label">Interested in online gaming</label>
                  <label className="pf-toggle" aria-label="Interested in online gaming">
                    <input
                      id="pf-online"
                      type="checkbox"
                      name="online"
                      checked={formData.online}
                      onChange={handleInputChange}
                    />
                    <span className="pf-toggle-track" aria-hidden="true" />
                  </label>
                </div>

                <div className="pf-field">
                  <label htmlFor="pf-radius" className="pf-label">Max proximity radius (km)</label>
                  <input
                    id="pf-radius"
                    className="pf-input"
                    inputMode="numeric"
                    type="text"
                    name="radius"
                    value={parseInt(formData.radius)}
                    onChange={handleInputChange}
                    aria-describedby="pf-radius-hint"
                  />
                  <p id="pf-radius-hint" className="pf-field-hint">
                    How far away can potential matches be?
                  </p>
                </div>

                <div className="pf-field">
                  <label htmlFor="pf-interests" className="pf-label">Interests</label>
                  <input
                    id="pf-interests"
                    className="pf-input"
                    type="text"
                    name="interests"
                    value={formData.interests}
                    onChange={handleInputChange}
                    required
                    aria-required="true"
                    placeholder="e.g. RPGs, strategy, FPS"
                  />
                </div>

                <div className="pf-field">
                  <div className="pf-actions">
                    <button type="button" onClick={handleSave} className="pf-btn pf-btn-primary">
                      Save changes
                    </button>
                    <button type="button" onClick={toggleEdit} className="pf-btn pf-btn-secondary">
                      Cancel
                    </button>
                  </div>
                </div>
              </div>

            ) : (

              /* ── View mode ── */
              <dl className="pf-view-grid">
                <div className="pf-view-item">
                  <dt className="pf-view-label">Email</dt>
                  <dd className="pf-view-value">{profile.email}</dd>
                </div>
                <div className="pf-view-item">
                  <dt className="pf-view-label">Username</dt>
                  <dd className="pf-view-value">{profile.username}</dd>
                </div>
                <div className="pf-view-item">
                  <dt className="pf-view-label">Languages</dt>
                  <dd className="pf-view-value">{profile.languages}</dd>
                </div>
                <div className="pf-view-item">
                  <dt className="pf-view-label">City</dt>
                  <dd className="pf-view-value">{profile.city}</dd>
                </div>
                <div className="pf-view-item pf-full-width">
                  <dt className="pf-view-label">About Me</dt>
                  <dd className="pf-view-value">{profile.aboutme}</dd>
                </div>
                <div className="pf-view-item pf-full-width">
                  <dt className="pf-view-label">Interests</dt>
                  <dd className="pf-view-value">{profile.interests}</dd>
                </div>
                <div className="pf-view-item">
                  <dt className="pf-view-label">Local groups</dt>
                  <dd className="pf-view-value">
                    <span className={`pf-badge ${profile.local ? 'pf-badge-yes' : 'pf-badge-no'}`}>
                      {profile.local ? 'Yes' : 'No'}
                    </span>
                  </dd>
                </div>
                <div className="pf-view-item">
                  <dt className="pf-view-label">Online gaming</dt>
                  <dd className="pf-view-value">
                    <span className={`pf-badge ${profile.online ? 'pf-badge-yes' : 'pf-badge-no'}`}>
                      {profile.online ? 'Yes' : 'No'}
                    </span>
                  </dd>
                </div>
                <div className="pf-view-item pf-full-width">
                  <dt className="pf-view-label">Max proximity radius</dt>
                  <dd className="pf-view-value">{profile.radius} km</dd>
                </div>

                {/* ── View mode actions: Edit + Set Location ── */}
                <div className="pf-view-item pf-full-width" style={{ borderBottom: 'none' }}>
                  <div className="pf-actions">
                    <button type="button" onClick={toggleEdit} className="pf-btn pf-btn-primary">
                      Edit profile
                    </button>
                    <button type="button" onClick={handleSetLocation} className="pf-btn pf-btn-secondary">
                      Set location
                    </button>
                  </div>
                </div>
              </dl>
            )}
          </div>

          {/* ── Logout ── */}
          <footer className="pf-footer">
            <Logout />
          </footer>

        </div>
      </main>
    </>
  );
};

export default UserProfile;
