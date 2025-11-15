import React from 'react';
import { useAuth } from '../context/AuthContext';
import { Navigate, useLocation } from 'react-router-dom';

// This component is a "wrapper".
// It takes 'children' (the component you want to protect) as a prop.
export default function ProtectedRoute({ children }) {
  const { currentUser } = useAuth();
  const location = useLocation();

  if (!currentUser) {
    // If the user is NOT logged in, redirect them to the /login page.
    // 'replace' stops them from using the "back" button to go back to the protected page.
    // 'state={{ from: location }}' is optional, but good practice.
    // It saves the page they were trying to access, so you can redirect them back after login.
    return <Navigate to="/login" replace state={{ from: location }} />;
  }

  // If the user IS logged in, render the component they were trying to access.
  return children;
}