import React, { createContext, useState, useContext, useEffect } from 'react';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { authAPI } from '../services/api';

const AuthContext = createContext();

export const useAuth = () => {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error('useAuth must be used within AuthProvider');
  }
  return context;
};

export const AuthProvider = ({ children }) => {
  const [user, setUser] = useState(null);

  // ✅ FIX 1: ADD loading state (CRITICAL)
  const [loading, setLoading] = useState(true);

  const [error, setError] = useState(null);

  useEffect(() => {
    checkAuth();
  }, []);

  // ✅ CHECK AUTH ON APP START
  const checkAuth = async () => {
    try {
      const token = await AsyncStorage.getItem('authToken');
      const userData = await AsyncStorage.getItem('userData');

      if (token && userData) {
        setUser(JSON.parse(userData));
      } else {
        setUser(null);
      }
    } catch (err) {
      console.error('Auth check error:', err);
      setUser(null);
    } finally {
      // ✅ FIX 2: ALWAYS STOP LOADING
      setLoading(false);
    }
  };

  // ✅ LOGIN
  const login = async (email, password) => {
    try {
      setError(null);

      const response = await authAPI.login(email, password);

      if (!response?.token || !response?.user) {
        throw new Error('Invalid response from server');
      }

      await AsyncStorage.setItem('authToken', response.token);
      await AsyncStorage.setItem('userData', JSON.stringify(response.user));

      setUser(response.user);

      return { success: true };
    } catch (err) {
      const errorMessage =
        err.response?.data?.message || err.message || 'Login failed';

      setError(errorMessage);
      return { success: false, error: errorMessage };
    }
  };

  // ✅ SIGNUP
  const signup = async (name, email, password, phone) => {
    try {
      setError(null);

      const response = await authAPI.signup(name, email, password, phone);

      if (!response?.token || !response?.user) {
        throw new Error('Invalid response from server');
      }

      await AsyncStorage.setItem('authToken', response.token);
      await AsyncStorage.setItem('userData', JSON.stringify(response.user));

      setUser(response.user);

      return { success: true };
    } catch (err) {
      const errorMessage =
        err.response?.data?.message || err.message || 'Signup failed';

      setError(errorMessage);
      return { success: false, error: errorMessage };
    }
  };

  // ✅ LOGOUT
  const logout = async () => {
    try {
      await AsyncStorage.removeItem('authToken');
      await AsyncStorage.removeItem('userData');
      setUser(null);
    } catch (err) {
      console.error('Logout error:', err);
    }
  };

  // ✅ UPDATE USER
  const updateUser = async (userData) => {
    try {
      await AsyncStorage.setItem('userData', JSON.stringify(userData));
      setUser(userData);
    } catch (err) {
      console.error('Update user error:', err);
    }
  };

  return (
    <AuthContext.Provider
      value={{
        user,
        loading,
        error,
        login,
        signup,
        logout,
        updateUser,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
};