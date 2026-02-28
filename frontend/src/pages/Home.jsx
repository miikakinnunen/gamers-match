import React, { useState } from "react";
import Login from "../components/auth/Login";
import Register from "../components/auth/Register";
import { useProfile } from "../components/profile/ProfileContext";
import Profile from "./Profile";

const styles = `
  .home-auth-wrapper {
    min-height: 100vh;
    background-color: #141414;
    background-image:
      radial-gradient(ellipse 60% 50% at 30% 20%, rgba(232,201,126,0.06) 0%, transparent 70%),
      radial-gradient(ellipse 40% 40% at 80% 80%, rgba(232,201,126,0.04) 0%, transparent 70%);
    display: flex;
    flex-direction: column;
    align-items: center;
    justify-content: center;
    padding: 2rem 1.5rem;
    gap: 0.5rem;
  }

  .home-auth-wrapper .lf-wrapper,
  .home-auth-wrapper .rf-wrapper {
    min-height: unset !important;
    padding: 0 !important;
    background: none !important;
    width: 100%;
    max-width: 420px;
    display: block;
  }

  .home-switch-btn {
    width: 100%;
    max-width: 420px;
    background: transparent;
    border: 1px solid #2e2e2e;
    border-radius: 6px;
    color: #7a7670;
    cursor: pointer;
    font-family: 'DM Sans', sans-serif;
    font-size: 0.875rem;
    font-weight: 500;
    padding: 0.75rem 1rem;
    text-align: center;
    transition: border-color 200ms ease, color 200ms ease, background 200ms ease;
  }

  .home-switch-btn:hover {
    border-color: #e8c97e;
    color: #e8c97e;
    background: rgba(232,201,126,0.05);
  }

  .home-switch-btn:focus-visible {
    outline: 2px solid #e8c97e;
    outline-offset: 3px;
  }

  @media (prefers-reduced-motion: reduce) {
    .home-switch-btn { transition: none; }
  }
`;

const Home = () => {
  const [isLoginPage, setIsLoginPage] = useState(true);
  const { profile } = useProfile();

  const handleRegistered = () => {
    setTimeout(() => setIsLoginPage(true), 1500);
  };

  if (!profile) return (
    <>
      <style>{styles}</style>
      <div className="home-auth-wrapper">
        {isLoginPage
          ? <Login />
          : <Register onRegistered={handleRegistered} />
        }
        <button
          className="home-switch-btn"
          onClick={() => setIsLoginPage(!isLoginPage)}
          aria-label={isLoginPage ? "Switch to registration" : "Switch to login"}
        >
          {isLoginPage ? "Don't have an account? Register →" : "← Already have an account? Login"}
        </button>
      </div>
    </>
  );

  return <Profile />;
};

export default Home;