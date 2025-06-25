// src/components/AuthReady.tsx

import React from 'react';
import { useAuth } from '../context/AuthContext';

const AuthReady: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const { isLoading } = useAuth();
  if (isLoading) return null;
  return <>{children}</>;
};

export default AuthReady;
