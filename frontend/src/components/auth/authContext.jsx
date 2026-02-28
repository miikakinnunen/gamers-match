import React, { createContext, useState, useEffect } from 'react';

const AuthContext = createContext();

export const AuthProvider = ({ children }) => {
    const [isUnauthorized, setIsUnauthorized] = useState(false);

    useEffect(() => {
        const handleUnauthorized = () => {
            setIsUnauthorized(true);
        };

        window.addEventListener('unauthorized', handleUnauthorized);

        return () => {
            window.removeEventListener('unauthorized', handleUnauthorized);
        };
    }, []);
    const resetUnauthorized = () => {
        setIsUnauthorized(false);
    };

    return (
        <AuthContext.Provider value={{ isUnauthorized, setIsUnauthorized, resetUnauthorized }}>
            {children} {/* Render the children components */}
        </AuthContext.Provider>
    );
};

export const useAuth = () => React.useContext(AuthContext);