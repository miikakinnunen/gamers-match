
import React from 'react';
import { BrowserRouter, Route, Routes, } from 'react-router-dom';
import Home from './pages/Home';
import PageTitle from './components/PageTitle';

import './App.css';
import Profile from './pages/Profile';
import { useAuth } from './components/auth/authContext';
import { AuthProvider } from './components/auth/authContext';
import { ProfileProvider } from './components/profile/ProfileContext';
import { MatchesProvider } from './components/matches/MatchesContext';

import NavBar from './components/navigation/NavBar';
import Matches from './pages/Matches';
import Connections from './pages/Connections';
import LoginPrompt from './components/auth/LoginPrompt';
import { ConnectionsProvider } from './components/connections/ConnectionContext';
import Requests from './pages/Requests';
import ErrorBoundary from './components/ErrorBoundary';

const AppContent = () => {
  //check if the user is unauthorized using the useAuth hook
  const { isUnauthorized } = useAuth();
  // Defining the main content of the app
  const content = (
    <ErrorBoundary>
    {isUnauthorized ? (
      <LoginPrompt />) : (
      <div>
        <NavBar />
        <Routes>
          <Route path="/" element={<>
            <PageTitle title="Home" />
            <Home />
          </>} />
          <Route path='/profile' element={<>
            <PageTitle title="Profile" />
            <Profile />
          </>} />
          <Route path='/matches' element={<>
            <PageTitle title="Matches" />
            <Matches />
          </>} />
          <Route path='/connections' element={<>
            <PageTitle title="Connections" />
            <Connections />
          </>} />
          <Route path='/requests' element={<>
            <PageTitle title="Requests" />
            <Requests />
          </>} />
        </Routes>
      </div>
    )}
    </ErrorBoundary>
  );
  return content;
}

function App() {
  return (
    <BrowserRouter>
      <AuthProvider>
        <ProfileProvider>
          <MatchesProvider>
            <ConnectionsProvider>
              <AppContent />
            </ConnectionsProvider>
          </MatchesProvider>
        </ProfileProvider>
      </AuthProvider>
    </BrowserRouter>
  );
}

export default App;
