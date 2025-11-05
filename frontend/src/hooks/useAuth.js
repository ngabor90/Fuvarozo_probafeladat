import { useContext } from 'react';
import { AuthContext } from '../context/AuthContext';

export const useAuth = () => {
  const context = useContext(AuthContext);
  
  if (!context) {
    throw new Error('useAuth must be used within AuthProvider');
  }

  const { user, logout, login, loading } = context;
  
  const isAdmin = () => {
    return user?.role === 'admin';
  };

  const isDriver = () => {
    return user?.role === 'driver';
  };
  
  return { 
    user, 
    logout, 
    login, 
    loading,
    isAdmin, 
    isDriver 
  };
};