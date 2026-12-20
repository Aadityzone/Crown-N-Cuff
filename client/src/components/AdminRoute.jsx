import React from 'react';
import { Navigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

const AdminRoute = ({ children }) => {
  const { user, loading } = useAuth();

  if (loading) {
    return (
      <div className="min-h-screen bg-black flex items-center justify-center">
        <div className="w-12 h-12 border-t-2 border-r-2 border-crimson rounded-full animate-spin"></div>
      </div>
    );
  }

  const isAdmin = user && user.role === 'admin';

  return isAdmin ? children : <Navigate to="/" replace />;
};

export default AdminRoute;