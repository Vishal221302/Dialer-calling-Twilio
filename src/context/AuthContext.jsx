/**
 * AuthContext — Compatibility shim.
 *
 * All authentication state and actions are now managed by Redux.
 * This file keeps the old `useAuth()` hook working for any components
 * that haven't been migrated yet, by delegating to the Redux store.
 */
import React, { createContext, useContext } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { logoutUser } from '../redux/auth/authActions';
import { useNavigate } from 'react-router-dom';

const AuthContext = createContext(null);

export const AuthProvider = ({ children }) => {
  // AuthProvider is kept for backward compatibility but is effectively a no-op.
  // The Provider tree now uses Redux (see App.jsx).
  return <AuthContext.Provider value={{}}>{children}</AuthContext.Provider>;
};

export const useAuth = () => {
  const dispatch = useDispatch();
  const navigate = useNavigate();
  const { user, token, loading } = useSelector((state) => state.auth);

  const logout = () => {
    dispatch(logoutUser());
    navigate('/login');
  };

  return { user, token, loading, logout };
};
