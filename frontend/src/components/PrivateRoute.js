import React, { useContext } from 'react';
import { Navigate, Outlet } from 'react-router-dom';
import AuthContext from '../context/AuthContext';

const PrivateRoute = () => {
    const { user } = useContext(AuthContext);

    // If user exists, show the child routes (Outlet). 
    // If not, redirect to /login
    return user ? <Outlet /> : <Navigate to="/login" />;
};

export default PrivateRoute;