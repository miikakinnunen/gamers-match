import React, { createContext, useState, useEffect, useContext, useRef, useCallback } from 'react';
import { useAuth } from '../auth/authContext';
import chatService from '../../services/chatService';

const ChatContext = createContext(undefined);

export const ChatsProvider = ({ children }) => {
	const [chats, setChats] = useState(null);

	const [loading, setLoading] = useState(true);
	const hasFetchedChats = useRef(false);
	const { setIsUnauthorized } = useAuth();

	const fetchChats = useCallback(async () => {
		try {
			const chats = await chatService.getChats();
			setChats(chats);
		} catch (error) {
			if (error.message === 'Unauthorized') {
				setIsUnauthorized(true)
			}
			console.error('Failed to fetch chats: ', error);
		} finally {
			setLoading(false);
			hasFetchedChats.current = true;
		}
	}, [setIsUnauthorized]);

	useEffect(() => {
		const isAuthenticated = () => {
			return localStorage.getItem('token');
		};
		if (isAuthenticated() && !hasFetchedChats.current) {
			fetchChats();
		} else {
			setLoading(false);
		}
	}, [fetchChats]);

	const clearChats = () => {
		setChats(null);
		setLoading(true);
		hasFetchedChats.current = false;
	};

	return (
		<ChatContext.Provider value={{ chats, setChats, loading, setLoading, fetchChats, clearChats }}>
			{children}
		</ChatContext.Provider>
	);
};

export const useChats = () => {
	return useContext(ChatContext);
};