//context for profile data state
import React, { createContext, useState, useEffect, useContext, useRef, useCallback } from 'react';
import matchService from '../../services/matchService';
import { useAuth } from '../auth/authContext';

const MatchesContext = createContext(undefined);

//Provide matches context to the application
export const MatchesProvider = ({ children }) => {
  const [matches, setMatches] = useState(null); // State to store profile data
  const [loading, setLoading] = useState(true); // State to manage loading status
  const [showNearbyOnly, setShowNearbyOnly] = useState(false);
  const [useAIMatches, setUseAIMatches] = useState(false);
  const [matchDataVersion, setMatchDataVersion] = useState(0);
  //const hasFetchedMatches = useRef(false); // Ref to track if profile has been fetched
  const { setIsUnauthorized } = useAuth(); // Access setIsUnauthorized from AuthContext to handle auth state update
  //fetch the profile data
  const fetchMatches = useCallback(async (nearby = showNearbyOnly, useAI = useAIMatches) => {
    setLoading(true);
    try {
      console.log("use ai?", useAIMatches)
      const getMatches = useAI ? matchService.getAIMatches : matchService.getMatches;
      const matches = await getMatches(nearby);

      setShowNearbyOnly(nearby);
      setUseAIMatches(useAI);
      setMatches(matches);

    } catch (error) {
      if (error.message === 'Unauthorized') {
        setIsUnauthorized(true); // Update unauthorized state if the error is 'Unauthorized'
      }
      console.error('Failed to fetch matches:', error);
    } finally {
      setLoading(false); // Set loading to false after fetching
      //hasFetchedMatches.current = true;
    }
  }, [setIsUnauthorized]);

  
  // Effect to fetch the profile when the component mounts
  // useEffect(() => {
  //   const isAuthenticated = () => {
  //     //check if a valid token exists in localStorage
  //     return localStorage.getItem('token');
  //   };
  //   if (isAuthenticated() && !hasFetchedMatches.current) {
  //     fetchMatches(false, false); //fetch matches if authenticated and not already fetched
  //   } else {
  //     setLoading(false);
  //   }
  // }, [fetchMatches]);
  // // Function to clear profile data
  const clearMatches = () => {
    setMatches(null); // Reset profile data
    setLoading(true); // Set loading to true for potential future fetches
    setMatchDataVersion((currentVersion) => currentVersion + 1);
    //hasFetchedMatches.current = false; // Mark profile as not fetched
  };

  return (
    // Provide profile context values to child components
    <MatchesContext.Provider
      value={{
        matches,
        setMatches,
        loading,
        clearMatches,
        fetchMatches,
        showNearbyOnly,
        useAIMatches,
        matchDataVersion,
      }}
    >
      {children}
    </MatchesContext.Provider>
  );
};

// Custom hook to use the matches context
export const useMatches = () => {
  return useContext(MatchesContext);
};
