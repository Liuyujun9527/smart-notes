import { useState, useEffect } from 'react';
import { getData, saveData } from '../utils/storage';

export const useTheme = () => {
  const [isDark, setIsDark] = useState(false);

  useEffect(() => {
    const data = getData();
    setIsDark(data.isDark || false);

    if (data.isDark) {
      document.documentElement.classList.add('dark');
    }
  }, []);

  const toggleTheme = () => {
    const newIsDark = !isDark;
    setIsDark(newIsDark);

    if (newIsDark) {
      document.documentElement.classList.add('dark');
    } else {
      document.documentElement.classList.remove('dark');
    }

    const data = getData();
    data.isDark = newIsDark;
    saveData(data);
  };

  return {
    isDark,
    toggleTheme
  };
};