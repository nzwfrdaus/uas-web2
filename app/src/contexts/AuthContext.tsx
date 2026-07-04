import React, { createContext, useContext, useState, useEffect, useCallback } from 'react';
import axios from 'axios';
import { useNavigate } from 'react-router-dom';

interface Admin {
  id: number;
  name: string;
  email: string;
  role: string;
  avatar?: string;
}

interface AuthContextType {
  admin: Admin | null;
  isAuthenticated: boolean;
  isLoading: boolean;
  login: (email: string, password: string, remember?: boolean) => Promise<void>;
  logout: () => void;
  updateAdmin: (admin: Admin) => void;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:5000/api';

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const [admin, setAdmin] = useState<Admin | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const navigate = useNavigate();

  useEffect(() => {
    const token = localStorage.getItem('kosthub_token') || sessionStorage.getItem('kosthub_token');
    if (token) {
      axios.defaults.headers.common['Authorization'] = `Bearer ${token}`;
      fetchProfile();
    } else {
      setIsLoading(false);
    }
  }, []);

  const fetchProfile = async () => {
    try {
      const response = await axios.get(`${API_URL}/auth/profile`);
      if (response.data.success) {
        setAdmin(response.data.data);
      }
    } catch (error) {
      localStorage.removeItem('kosthub_token');
      sessionStorage.removeItem('kosthub_token');
      delete axios.defaults.headers.common['Authorization'];
    } finally {
      setIsLoading(false);
    }
  };

  const login = async (email: string, password: string, remember?: boolean) => {
    const response = await axios.post(`${API_URL}/auth/login`, { email, password, remember });
    if (response.data.success) {
      const { token, admin } = response.data.data;
      const storage = remember ? localStorage : sessionStorage;
      storage.setItem('kosthub_token', token);
      axios.defaults.headers.common['Authorization'] = `Bearer ${token}`;
      setAdmin(admin);
    }
  };

  const logout = useCallback(() => {
    localStorage.removeItem('kosthub_token');
    sessionStorage.removeItem('kosthub_token');
    delete axios.defaults.headers.common['Authorization'];
    setAdmin(null);
    navigate('/login');
  }, [navigate]);

  const updateAdmin = (updatedAdmin: Admin) => {
    setAdmin(updatedAdmin);
  };

  return (
    <AuthContext.Provider
      value={{
        admin,
        isAuthenticated: !!admin,
        isLoading,
        login,
        logout,
        updateAdmin
      }}
    >
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const context = useContext(AuthContext);
  if (context === undefined) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
}
