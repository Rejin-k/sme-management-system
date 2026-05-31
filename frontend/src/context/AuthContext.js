import { createContext, useState } from 'react';
import { jwtDecode } from 'jwt-decode';
import { useNavigate } from 'react-router-dom';

const AuthContext = createContext();

export default AuthContext;

export const AuthProvider = ({ children }) => {

    let [authTokens, setAuthTokens] = useState(() =>
        localStorage.getItem('authTokens') ? JSON.parse(localStorage.getItem('authTokens')) : null
    );

    let [user, setUser] = useState(() =>
        localStorage.getItem('authTokens') ? jwtDecode(localStorage.getItem('authTokens')) : null
    );

    const navigate = useNavigate();

    // --- HELPER 1: Raw API Call (Used by LoginScreen Wizard) ---
    const loginAPI = async (username, password) => {
        let response = await fetch('http://127.0.0.1:8000/api/token/', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ username, password })
        });
        let data = await response.json();
        return { status: response.status, data };
    };

    // --- HELPER 2: Save State & Redirect ---
    const finishLogin = (data) => {
        setAuthTokens(data);
        setUser(jwtDecode(data.access));
        localStorage.setItem('authTokens', JSON.stringify(data));
        navigate('/');
    };

    // --- Standard Login Function (If needed elsewhere) ---
    const loginUser = async (e) => {
        e.preventDefault();
        const username = e.target.username.value;
        const password = e.target.password.value;

        const result = await loginAPI(username, password);

        if (result.status === 200) {
            finishLogin(result.data);
        } else {
            alert('Login failed! Check credentials.');
        }
    };

    const logoutUser = () => {
        setAuthTokens(null);
        setUser(null);
        localStorage.removeItem('authTokens');
        navigate('/login');
    };

    let contextData = {
        user: user,
        authTokens: authTokens,
        loginUser: loginUser,
        loginAPI: loginAPI,      // <--- Exposed for LoginScreen
        finishLogin: finishLogin,// <--- Exposed for LoginScreen
        logoutUser: logoutUser,
    };

    return (
        <AuthContext.Provider value={contextData}>
            {children}
        </AuthContext.Provider>
    );
};