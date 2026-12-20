import React, { createContext, useState, useEffect, useContext } from 'react';
import api from '../services/api';
import { registerDeviceForNotifications } from '../services/notificationService';

const AuthContext = createContext();

export const AuthProvider = ({ children }) => {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  // Check if user is logged in on page reload
  const checkUserSession = async () => {
    try {
      const { data } = await api.get('/api/auth/me');
      setUser(data);
    } catch (err) {
      setUser(null);
    } finally {
      setLoading(false);
    }
  };
  
  useEffect(() => {
    checkUserSession();
  }, []);
  useEffect(() => {
  if (!user) {
    return;
  }

  registerDeviceForNotifications();
}, [user]);

  const login = async (email, password) => {
    setLoading(true);
    setError(null);
    try {
      const { data } = await api.post('/api/auth/login', { email, password });
      setUser(data);
      return data;
    } catch (err) {
      const msg = err.response?.data?.message || 'Invalid email or password.';
      setError(msg);
      throw new Error(msg);
    } finally {
      setLoading(false);
    }
  };
  const googleLogin = async (credential) => {
    setLoading(true);
    setError(null);

    try {
      if (!credential) {
        throw new Error('No Google credential received.');
      }

      const { data } = await api.post('/api/auth/google', {
        credential
      });

      setUser(data);

      return data;
    } catch (err) {
      let msg = 'Google sign-in failed.';
      if (err.response?.data?.message) {
        msg = err.response.data.message;
      } else if (err.code === 'ERR_NETWORK' || !err.response) {
        msg = 'Unable to connect to authentication server. Please check your network or server status.';
      } else if (err.response?.status === 502 || err.response?.status === 503 || err.response?.status === 504) {
        msg = `Authentication server is currently unavailable (status ${err.response.status}).`;
      } else if (err.message) {
        msg = err.message;
      }

      setError(msg);
      throw new Error(msg);
    } finally {
      setLoading(false);
    }
  };

  const register = async (name, email, password, phone) => {
    setLoading(true);
    setError(null);
    try {
      const { data } = await api.post('/api/auth/register', { name, email, password, phone });
      setUser(data);
      return data;
    } catch (err) {
      const msg = err.response?.data?.message || 'Registration failed.';
      setError(msg);
      throw new Error(msg);
    } finally {
      setLoading(false);
    }
  };

  const logout = async () => {
    setLoading(true);
    try {
      await api.post('/api/auth/logout');
    } catch (err) {
      console.error('Logout error on backend:', err);
    } finally {
      setUser(null);
      setLoading(false);
    }
  };

  const updateProfile = async (profileData) => {
    setLoading(true);
    setError(null);
    try {
      const { data } = await api.put('/api/auth/profile', profileData);
      setUser(data);
      return data;
    } catch (err) {
      const msg = err.response?.data?.message || 'Profile update failed.';
      setError(msg);
      throw new Error(msg);
    } finally {
      setLoading(false);
    }
  };

  return (
    <AuthContext.Provider
      value={{
        user,
        loading,
        error,
        login,
        googleLogin,
        register,
        logout,
        updateProfile,
        checkUserSession
      }}
    >
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = () => useContext(AuthContext);
