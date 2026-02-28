import React from 'react';
import { useAuth } from '../../components/auth/authContext';
import { useNavigate } from 'react-router-dom';
import "../../css/Home.css";

const LoginPrompt = () => {
	const { isUnauthorized, resetUnauthorized } = useAuth();

	const navigate = useNavigate();

	const handleLoginRedirect = () => {
		resetUnauthorized();
		navigate('/');
	};

	if (!isUnauthorized) return null;

	return (
		<div className="login-prompt">
			<p>Please login to view this page.</p>
			<button onClick={handleLoginRedirect}>Login</button>
		</div>
	);
};
export default LoginPrompt;