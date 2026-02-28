import React from "react";
import { Link } from "react-router-dom";

const ProfileCompletePrompt = () => {
  return (
    <div className="center">
      <h3>Please complete your profile to view this page</h3>
      <Link to="/profile"><h4>Profile page</h4></Link>
    </div>
  )
}

export default ProfileCompletePrompt;
