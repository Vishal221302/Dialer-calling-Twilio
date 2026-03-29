import React from 'react';
import { Navigate } from 'react-router-dom';
import { useSelector } from 'react-redux';

/**
 * ProtectedRoute — renders children only when a valid token exists in Redux state.
 * Redirects to /login if unauthenticated.
 */
export default function ProtectedRoute({ children }) {
  const { token, loading } = useSelector((state) => state.auth);

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gray-950">
        <div className="w-10 h-10 rounded-full border-4 border-indigo-500/30 border-t-indigo-500 animate-spin" />
      </div>
    );
  }

  return token ? children : <Navigate to="/login" replace />;
}
