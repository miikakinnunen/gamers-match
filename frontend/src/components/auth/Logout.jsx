import React from "react";
import { useNavigate } from "react-router-dom";
import authService from "../../services/authService";
import { useProfile } from "../profile/ProfileContext";
import { useMatches } from "../matches/MatchesContext";
import { LuLogOut } from "react-icons/lu";


const Logout = () => {
  const navigate = useNavigate();
  const { profile, clearProfile } = useProfile();
  const { clearMatches } = useMatches();
  const handleLogout = async () => {
    try {
      await authService.logout();
      clearProfile();
      clearMatches();
      navigate('/');
    } catch (error) {
      console.error("Error during logout", error);
    }
  };
  if (!profile) return <></>
  return (
    <div className="logout-cont" aria-label="Log out of your account">
      {/* Logout button */}
      <button onClick={handleLogout}>
        <LuLogOut />
      </button>
    </div>
  );
};

export default Logout;