import React, { createContext, useContext, useState, useEffect } from 'react';

const ThemeContext = createContext(null);

// Provider tema menyimpan pilihan light/dark dan menerapkannya ke elemen <html>.
export const ThemeProvider = ({ children }) => {
  const [theme, setTheme] = useState(() => localStorage.getItem('timedoor_theme') || 'light');

  // Setiap perubahan theme langsung disimpan agar tetap sama saat halaman dibuka ulang.
  useEffect(() => {
    document.documentElement.setAttribute('data-theme', theme);
    localStorage.setItem('timedoor_theme', theme);
  }, [theme]);

  // Toggle sederhana untuk mengganti tema aktif.
  const toggleTheme = () => setTheme(t => t === 'light' ? 'dark' : 'light');

  return (
    <ThemeContext.Provider value={{ theme, toggleTheme }}>
      {children}
    </ThemeContext.Provider>
  );
};

// Hook singkat untuk mengambil theme dan fungsi toggleTheme.
export const useTheme = () => useContext(ThemeContext);
