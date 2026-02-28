import React, { useEffect } from 'react';
import "../css/Profile.css";
import { useProfile } from "../components/profile/ProfileContext";
import UserProfile from "../components/profile/UserProfile";
import SetupProfile from "../components/profile/SetupProfile";
import Loading from '../components/Loading';

const Profile = () => {
  const { profile, loading, isProfileComplete, fetchProfile } = useProfile();
  useEffect(() => {
    if (!profile) {
      fetchProfile();
    }
  }, [loading, fetchProfile, profile]);
  // Loading and incomplete profile handling
  if (loading || !profile) return <Loading />;
  if (!isProfileComplete) return <SetupProfile />;
  return (
    <UserProfile />
  );
};

export default Profile;