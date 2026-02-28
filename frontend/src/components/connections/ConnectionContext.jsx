import React, { createContext, useState, useEffect, useContext, useRef, useCallback } from 'react';
import { useAuth } from '../auth/authContext';
import connectionService from '../../services/connectionService';
import chatService from '../../services/chatService';

const ConnectionsContext = createContext(undefined);

//Provide profile context to the application
export const ConnectionsProvider = ({ children }) => {
  const [connections, setConnections] = useState(null); // State to store connections data
  const [requests, setRequests] = useState(null); // State to store connection requests data
  const [chats, setChats] = useState(null);
  const [currentUserID, setCurrentUserID] = useState(null);

  const [loading, setLoading] = useState(true); // State to manage loading status
  const hasFetchedConnections = useRef(false); // Ref to track if connections+request has been fetched
  const { setIsUnauthorized } = useAuth(); // Access setIsUnauthorized from AuthContext to handle auth state update
  //fetch the connections data
  const fetchConnectionsAndRequests = useCallback(async () => {
    try {
      const connections = await connectionService.getConnections();
      setConnections(connections);
      const requests = await connectionService.getConnectionRequests();
      setRequests(requests);
      const chats = await chatService.getChats();
      setChats(chats);
      const currentUserID = await chatService.meID();
      setCurrentUserID(currentUserID);
    } catch (error) {
      if (error.message === 'Unauthorized') {
        setIsUnauthorized(true); // Update unauthorized state if the error is 'Unauthorized'
      }
      console.error('Failed to fetch connections:', error);
    } finally {
      setLoading(false); // Set loading to false after fetching
      hasFetchedConnections.current = true; // Mark connections as fetched
    }
  }, [setIsUnauthorized]);
  // Effect to fetch the profile when the component mounts
  useEffect(() => {
    const isAuthenticated = () => {
      //check if a valid token exists in localStorage
      return localStorage.getItem('token');
    };
    if (isAuthenticated() && !hasFetchedConnections.current) {
      //fetch connections + requests if authenticated and not already fetched
      fetchConnectionsAndRequests();
    } else {
      setLoading(false);
    }
  }, [fetchConnectionsAndRequests]);
  // Function to clear profile data
  const clearConnections = () => {
    setConnections(null);
    setRequests(null);
    setLoading(true); // Set loading to true for potential future fetches
    setChats(null);
    setCurrentUserID(null);
    hasFetchedConnections.current = false;
  };

  return (
    // Provide connections context values to child components
    <ConnectionsContext.Provider value={{ connections, setConnections, requests, setRequests, chats, setChats, currentUserID, setCurrentUserID, loading, fetchConnectionsAndRequests, clearConnections }}>
      {children}
    </ConnectionsContext.Provider>
  );
};

// Custom hook to use the profile context
export const useConnections = () => {
  return useContext(ConnectionsContext);
};