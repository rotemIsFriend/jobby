import React, { useEffect } from 'react';
import { Navigate, Routes, Route, useNavigate } from 'react-router-dom';

import LoginRegisterPage from './pages/LoginRegisterPage';
import DashboardPage from './pages/DashboardPage';
import ProfilePage from './pages/ProfilePage';
import JobsPage from './pages/JobsPage';
import FavoritesPage from './pages/FavoritesPage';

import ProtectedRoute from './components/ProtectedRoute';
import AppNavBar from './components/AppNavBar';
import AuthReady from './components/AuthReady';

import { AuthProvider, useAuth } from './context/AuthContext';
import { FavoritesProvider } from './context/FavoritesContext';

import { setupInterceptors } from './services/setupInterceptors';

function InnerApp() {
  const { isAuthenticated, isLoading, logout } = useAuth();
  const navigate = useNavigate();

  useEffect(() => {
    setupInterceptors(logout, navigate);
  }, [logout, navigate]);

  if (isLoading) {
    return null;
  }

  return (
    <FavoritesProvider>
      {isAuthenticated && <AppNavBar />}
      <Routes>
        <Route
          path="/"
          element={<Navigate to={isAuthenticated ? '/dashboard' : '/login'} replace />}
        />
        <Route path="/login" element={<LoginRegisterPage />} />
        <Route path="/register" element={<Navigate to="/login" replace />} />
        <Route
          path="/dashboard"
          element={
            <ProtectedRoute>
              <DashboardPage />
            </ProtectedRoute>
          }
        />
        <Route
          path="/profile"
          element={
            <ProtectedRoute>
              <ProfilePage />
            </ProtectedRoute>
          }
        />
        <Route
          path="/jobs"
          element={
            <ProtectedRoute>
              <JobsPage />
            </ProtectedRoute>
          }
        />
        <Route
          path="/favorites"
          element={
            <ProtectedRoute>
              <FavoritesPage />
            </ProtectedRoute>
          }
        />
      </Routes>
    </FavoritesProvider>
  );
}

function App() {
  return (
    <AuthProvider>
      <AuthReady>
        <InnerApp />
      </AuthReady>
    </AuthProvider>
  );
}

export default App;
