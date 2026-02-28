//context for profile data state
import React, { createContext, useState, useEffect, useContext, useRef, useCallback } from 'react';
import profileService from '../../services/profileService';
import { useAuth } from '../auth/authContext';

const ProfileContext = createContext(undefined);

//Provide profile context to the application
export const ProfileProvider = ({ children }) => {
  const [profile, setProfile] = useState(null); // State to store profile data
  const [loading, setLoading] = useState(true); // State to manage loading status
  const [isProfileComplete, setIsProfileComplete] = useState(false); // State to track profile completion status
  const hasFetchedProfile = useRef(false); // Ref to track if profile has been fetched
  const { setIsUnauthorized } = useAuth(); // Access setIsUnauthorized from AuthContext to handle auth state update
  //fetch the profile data
  const fetchProfile = useCallback(async () => {
    try {
      const profile = await profileService.getProfile();
      setProfile(profile);
      // check profiledone field
      const isComplete = profile.profiledone && profile.username && profile.aboutme;
      setIsProfileComplete(isComplete);
    } catch (error) {
      if (error.message === 'Unauthorized') {
        setIsUnauthorized(true); // Update unauthorized state if the error is 'Unauthorized'
      }
      console.error('Failed to fetch profile:', error);
    } finally {
      setLoading(false); // Set loading to false after fetching
      hasFetchedProfile.current = true; // Mark profile as fetched
    }
  }, [setIsUnauthorized]);
  // Effect to fetch the profile when the component mounts
  useEffect(() => {
    const isAuthenticated = () => {
      //check if a valid token exists in localStorage
      return localStorage.getItem('token');
    };
    if (isAuthenticated() && !hasFetchedProfile.current) {
      fetchProfile(); //fetch profile if authenticated and not already fetched
    } else {
      setLoading(false);
    }
  }, [fetchProfile]);
  // Function to clear profile data
  const clearProfile = () => {
    setProfile(null); // Reset profile data
    setIsProfileComplete(false); // Reset profile completion status
    setLoading(true); // Set loading to true for potential future fetches
    hasFetchedProfile.current = false; // Mark profile as not fetched
  };

  return (
    // Provide profile context values to child components
    <ProfileContext.Provider value={{ profile, setProfile, loading, isProfileComplete, setIsProfileComplete, clearProfile, fetchProfile }}>
      {children}
    </ProfileContext.Provider>
  );
};

// Custom hook to use the profile context
export const useProfile = () => {
  return useContext(ProfileContext);
};