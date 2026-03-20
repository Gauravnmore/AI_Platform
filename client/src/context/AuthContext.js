import React, { createContext, useContext, useState, useEffect } from 'react';
import axios from 'axios';

const AuthContext = createContext();

const API = process.env.REACT_APP_API_URL || 'http://localhost:5000/api';

// Axios header set/remove kara
const setAuthHeader = (token) => {
  if (token) {
    axios.defaults.headers.common['Authorization'] = `Bearer ${token}`;
  } else {
    delete axios.defaults.headers.common['Authorization'];
  }
};

export const AuthProvider = ({ children }) => {
  const [user,    setUser]    = useState(null);
  const [token,   setToken]   = useState(localStorage.getItem('token'));
  const [loading, setLoading] = useState(true);

  // App load hotana stored token verify kara
  useEffect(() => {
    const verifyToken = async () => {
      const stored = localStorage.getItem('token');
      if (stored) {
        setAuthHeader(stored);
        try {
          const { data } = await axios.get(`${API}/auth/me`);
          if (data.success) {
            setUser(data.user);
            setToken(stored);
          } else {
            logout();
          }
        } catch {
          logout();
        }
      }
      setLoading(false);
    };
    verifyToken();
  }, []);

  // Token aani user save kara
  const saveAuth = (newToken, newUser) => {
    localStorage.setItem('token', newToken);
    setAuthHeader(newToken);
    setToken(newToken);
    setUser(newUser);
  };

  // Logout — sab clear kara
  const logout = () => {
    localStorage.removeItem('token');
    setAuthHeader(null);
    setToken(null);
    setUser(null);
  };

  // Email Register
  const register = async ({ name, email, password }) => {
    const { data } = await axios.post(`${API}/auth/register`, {
      name, email, password,
    });
    if (data.success) saveAuth(data.token, data.user);
    return data;
  };

  // Email Login
  const login = async ({ email, password }) => {
    const { data } = await axios.post(`${API}/auth/login`, {
      email, password,
    });
    if (data.success) saveAuth(data.token, data.user);
    return data;
  };

  // Google Login
  const googleLogin = async (credential) => {
    const { data } = await axios.post(`${API}/auth/google`, { credential });
    if (data.success) saveAuth(data.token, data.user);
    return data;
  };

  return (
    <AuthContext.Provider
      value={{ user, token, loading, register, login, googleLogin, logout }}
    >
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = () => useContext(AuthContext);