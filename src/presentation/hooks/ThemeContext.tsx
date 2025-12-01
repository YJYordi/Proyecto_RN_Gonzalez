import React, { createContext, useContext, useState, useEffect, useMemo, ReactNode } from 'react';
import { StorageService } from '../../infrastructure/storage/StorageService';
import { ThemeMode, ThemeColors, Theme } from './useTheme';

const lightColors: ThemeColors = {
  primary: '#4A90E2',
  onPrimary: '#FFFFFF',
  primaryContainer: '#357ABD',
  onPrimaryContainer: '#FFFFFF',
  secondary: '#666666',
  onSecondary: '#FFFFFF',
  secondaryContainer: '#E8F0FE',
  onSecondaryContainer: '#4A90E2',
  tertiary: '#4CAF50',
  onTertiary: '#FFFFFF',
  tertiaryContainer: '#E8F5E9',
  onTertiaryContainer: '#2E7D32',
  error: '#E53935',
  onError: '#FFFFFF',
  errorContainer: '#FFEBEE',
  onErrorContainer: '#C62828',
  background: '#F5F7FA',
  onBackground: '#333333',
  surface: '#FFFFFF',
  onSurface: '#333333',
  surfaceVariant: '#F9F9F9',
  onSurfaceVariant: '#666666',
  outline: '#E0E0E0',
  text: '#333333',
  textSecondary: '#666666',
  inputBackground: '#F9F9F9',
  inputBorder: '#E0E0E0',
  border: '#E0E0E0',
  success: '#4CAF50',
};

const darkColors: ThemeColors = {
  primary: '#5BA3F5',
  onPrimary: '#FFFFFF',
  primaryContainer: '#4A90E2',
  onPrimaryContainer: '#FFFFFF',
  secondary: '#999999',
  onSecondary: '#FFFFFF',
  secondaryContainer: '#2A3A4A',
  onSecondaryContainer: '#5BA3F5',
  tertiary: '#66BB6A',
  onTertiary: '#FFFFFF',
  tertiaryContainer: '#1B5E20',
  onTertiaryContainer: '#81C784',
  error: '#EF5350',
  onError: '#FFFFFF',
  errorContainer: '#B71C1C',
  onErrorContainer: '#FFCDD2',
  background: '#1A1A1A',
  onBackground: '#E0E0E0',
  surface: '#2C2C2C',
  onSurface: '#E0E0E0',
  surfaceVariant: '#3A3A3A',
  onSurfaceVariant: '#B0B0B0',
  outline: '#444444',
  text: '#E0E0E0',
  textSecondary: '#B0B0B0',
  inputBackground: '#3A3A3A',
  inputBorder: '#555555',
  border: '#444444',
  success: '#66BB6A',
};

const lightTheme: Theme = {
  colors: lightColors,
  dark: false,
};

const darkTheme: Theme = {
  colors: darkColors,
  dark: true,
};

const storageService = new StorageService();
const THEME_KEY = 'theme';

interface ThemeContextType {
  theme: Theme;
  colors: ThemeColors;
  themeMode: ThemeMode;
  isDark: boolean;
  toggleTheme: () => Promise<void>;
  setThemeMode: (mode: ThemeMode) => Promise<void>;
  isLoading: boolean;
}

const ThemeContext = createContext<ThemeContextType | undefined>(undefined);

export const ThemeProvider: React.FC<{ children: ReactNode }> = ({ children }) => {
  const [themeMode, setThemeModeState] = useState<ThemeMode>('light');
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    loadTheme();
  }, []);

  const loadTheme = async () => {
    try {
      const savedTheme = await storageService.getItem(THEME_KEY);
      if (savedTheme && (savedTheme === 'light' || savedTheme === 'dark')) {
        const mode = savedTheme as ThemeMode;
        setThemeModeState(mode);
        console.log('Theme loaded from storage:', mode);
      } else {
        setThemeModeState('light');
      }
    } catch (error) {
      console.error('Error loading theme:', error);
      setThemeModeState('light');
    } finally {
      setIsLoading(false);
    }
  };

  const setThemeMode = async (mode: ThemeMode) => {
    try {
      await storageService.setItem(THEME_KEY, mode);
      setThemeModeState(mode);
      console.log('Theme saved to storage:', mode);
    } catch (error) {
      console.error('Error saving theme:', error);
    }
  };

  const toggleTheme = async () => {
    const newMode: ThemeMode = themeMode === 'light' ? 'dark' : 'light';
    await setThemeMode(newMode);
  };

  const theme = useMemo(() => {
    return themeMode === 'dark' ? darkTheme : lightTheme;
  }, [themeMode]);

  const isDark = themeMode === 'dark';
  const currentTheme = theme || lightTheme;
  const currentColors = currentTheme.colors || lightColors;

  const value: ThemeContextType = {
    theme: currentTheme,
    colors: currentColors,
    themeMode,
    isDark,
    toggleTheme,
    setThemeMode,
    isLoading,
  };

  return <ThemeContext.Provider value={value}>{children}</ThemeContext.Provider>;
};

export const useTheme = (): ThemeContextType => {
  const context = useContext(ThemeContext);
  if (!context) {
    throw new Error('useTheme must be used within a ThemeProvider');
  }
  return context;
};

