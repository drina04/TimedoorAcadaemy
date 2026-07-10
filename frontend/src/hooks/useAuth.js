import React, { createContext, useContext, useState } from 'react';
import { authAPI, isApiConfigured, normalizeUser } from '../utils/api';
import { MOCK_USERS } from '../utils/mockData';

const AuthContext = createContext(null);

const findMockUser = (email, password) => {
  const allUsers = [...MOCK_USERS.admin, ...MOCK_USERS.teachers];
  return allUsers.find(u => u.email.toLowerCase() === email.trim().toLowerCase() && u.password === password);
};

const setSessionUser = (userData, setUser) => {
  setUser(userData);
  sessionStorage.setItem('timedoor_user', JSON.stringify(userData));
};

// Provider auth menyimpan user login di state dan sessionStorage.
export const AuthProvider = ({ children }) => {
  const [user, setUser] = useState(() => {
    const saved = sessionStorage.getItem('timedoor_user');
    return saved ? normalizeUser(JSON.parse(saved)) : null;
  });

  // Login mendukung dua mode: mockData untuk demo lokal dan API backend bila REACT_APP_API_URL diisi.
  const login = async (email, password) => {
    const useMock = process.env.REACT_APP_USE_MOCKS === 'true' || !isApiConfigured();

    if (!useMock) {
      try {
        const data = await authAPI.login(email, password);
        sessionStorage.setItem('timedoor_token', data.token);
        sessionStorage.setItem('timedoor_user', JSON.stringify(data.user));
        setUser(data.user);
        return { success: true };
      } catch (error) {
        const found = findMockUser(email, password);
        if (found) {
          const userData = normalizeUser({ id: found.id, name: found.name, email: found.email, role: found.role });
          setSessionUser(userData, setUser);
          return { success: true, fallback: 'mock' };
        }

        return { success: false, error: error.message || 'Tidak bisa terhubung ke server' };
      }
    }

    const found = findMockUser(email, password);
    if (found) {
      const userData = normalizeUser({ id: found.id, name: found.name, email: found.email, role: found.role });
      setSessionUser(userData, setUser);
      return { success: true };
    }

    return { success: false, error: 'Username atau password salah!' };
  };

  // Logout membersihkan state user dan token yang tersimpan di browser.
  const logout = () => {
    setUser(null);
    sessionStorage.removeItem('timedoor_user');
    sessionStorage.removeItem('timedoor_token');
  };

  return (
    <AuthContext.Provider value={{ user, login, logout, loading: false }}>
      {children}
    </AuthContext.Provider>
  );
};

// Hook singkat supaya komponen lain bisa membaca user, login, dan logout.
export const useAuth = () => useContext(AuthContext);
