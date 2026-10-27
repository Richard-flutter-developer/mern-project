import React, { createContext, useContext, useState, useEffect } from 'react';
import { authApi } from '../services/api';

const AuthContext = createContext(null);

export const AuthProvider = ({ children }) => {
  const [user, setUser] = useState(() => {
    const saved = localStorage.getItem('paint_auth_user');
    return saved ? JSON.parse(saved) : null;
  });
  const [token, setToken] = useState(() => localStorage.getItem('paint_auth_token') || null);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    const initAuth = async () => {
      const storedToken = localStorage.getItem('paint_auth_token');
      if (storedToken) {
        try {
          const res = await authApi.getMe();
          if (res.data?.user?.role !== 'owner') {
            throw new Error('Access restricted to Business Owners only.');
          }
          setUser(res.data.user);
          localStorage.setItem('paint_auth_user', JSON.stringify(res.data.user));
        } catch (err) {
          console.error('[Auth] Session validation failed:', err.message);
          localStorage.removeItem('paint_auth_token');
          localStorage.removeItem('paint_auth_user');
          setUser(null);
          setToken(null);
        }
      }
      setIsLoading(false);
    };

    initAuth();
  }, []);

  const login = async (email, password) => {
    const res = await authApi.login({ email, password });
    const { token: newToken, user: newUser } = res.data;
    if (newUser?.role !== 'owner') {
      throw new Error('Access restricted to Business Owners only. Other staff roles are not authorized.');
    }
    localStorage.setItem('paint_auth_token', newToken);
    localStorage.setItem('paint_auth_user', JSON.stringify(newUser));
    setToken(newToken);
    setUser(newUser);
    return newUser;
  };

  const logout = () => {
    localStorage.removeItem('paint_auth_token');
    localStorage.removeItem('paint_auth_user');
    setUser(null);
    setToken(null);
  };

  const hasRole = (...roles) => {
    if (!user) return false;
    return roles.includes(user.role);
  };

  return (
    <AuthContext.Provider
      value={{
        user,
        token,
        isAuthenticated: !!token && !!user,
        isLoading,
        login,
        logout,
        hasRole,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = () => {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
};
