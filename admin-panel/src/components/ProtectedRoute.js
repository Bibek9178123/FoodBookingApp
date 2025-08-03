import React from 'react';
import { Navigate } from 'react-router-dom';
import adminAuth from '../services/adminAuth';

const ProtectedRoute = ({ children }) => {
  const isAuthenticated = adminAuth.isLoggedIn();
  
  if (!isAuthenticated) {
    return <Navigate to="/login" replace />;
  }
  
  return children;
};

export default ProtectedRoute;
