import { useState, useEffect, useMemo } from 'react';
import { StorageService } from '../../infrastructure/storage/StorageService';

export type ThemeMode = 'light' | 'dark';

export interface ThemeColors {
  primary: string;
  background: string;
  surface: string;
  text: string;
  textSecondary: string;
  onSurface: string;
  outline: string;
  error: string;
  inputBackground: string;
  inputBorder: string;
  border: string;
  success?: string;
  [key: string]: any;
}

export interface Theme {
  colors: ThemeColors;
  dark: boolean;
}

const lightColors: ThemeColors = {
  // Paleta educativa del Front_Mock
  primary: '#4A90E2', // Azul principal
  onPrimary: '#FFFFFF',
  primaryContainer: '#357ABD', // Azul más oscuro para gradientes
  onPrimaryContainer: '#FFFFFF',
  secondary: '#666666', // Gris medio
  onSecondary: '#FFFFFF',
  secondaryContainer: '#E8F0FE', // Azul muy claro
  onSecondaryContainer: '#4A90E2',
  tertiary: '#4CAF50', // Verde para éxito
  onTertiary: '#FFFFFF',
  tertiaryContainer: '#E8F5E9',
  onTertiaryContainer: '#2E7D32',
  error: '#E53935', // Rojo para errores
  onError: '#FFFFFF',
  errorContainer: '#FFEBEE',
  onErrorContainer: '#C62828',
  background: '#F5F7FA', // Fondo gris muy claro
  onBackground: '#333333', // Texto principal
  surface: '#FFFFFF', // Superficie blanca
  onSurface: '#333333', // Texto sobre superficie
  surfaceVariant: '#F9F9F9', // Variante de superficie
  onSurfaceVariant: '#666666',
  outline: '#E0E0E0', // Bordes
  text: '#333333', // Texto principal
  textSecondary: '#666666', // Texto secundario
  inputBackground: '#F9F9F9', // Fondo de inputs
  inputBorder: '#E0E0E0', // Borde de inputs
  border: '#E0E0E0', // Bordes generales
  success: '#4CAF50', // Verde éxito
};

const darkColors: ThemeColors = {
  // Versión oscura de la paleta educativa
  primary: '#5BA3F5', // Azul más claro para modo oscuro
  onPrimary: '#FFFFFF',
  primaryContainer: '#4A90E2',
  onPrimaryContainer: '#FFFFFF',
  secondary: '#999999', // Gris más claro
  onSecondary: '#FFFFFF',
  secondaryContainer: '#2A3A4A', // Azul oscuro
  onSecondaryContainer: '#5BA3F5',
  tertiary: '#66BB6A', // Verde más claro
  onTertiary: '#FFFFFF',
  tertiaryContainer: '#1B5E20',
  onTertiaryContainer: '#81C784',
  error: '#EF5350', // Rojo más claro
  onError: '#FFFFFF',
  errorContainer: '#B71C1C',
  onErrorContainer: '#FFCDD2',
  background: '#1A1A1A', // Fondo oscuro
  onBackground: '#E0E0E0', // Texto claro
  surface: '#2C2C2C', // Superficie oscura
  onSurface: '#E0E0E0', // Texto sobre superficie
  surfaceVariant: '#3A3A3A', // Variante de superficie
  onSurfaceVariant: '#B0B0B0',
  outline: '#444444', // Bordes oscuros
  text: '#E0E0E0', // Texto principal
  textSecondary: '#B0B0B0', // Texto secundario
  inputBackground: '#3A3A3A', // Fondo de inputs
  inputBorder: '#555555', // Borde de inputs
  border: '#444444', // Bordes generales
  success: '#66BB6A', // Verde éxito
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

export const useTheme = () => {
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
        console.log('Theme loaded:', mode); // Debug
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
      console.log('Theme saved:', mode); // Debug
    } catch (error) {
      console.error('Error saving theme:', error);
    }
  };

  const toggleTheme = async () => {
    const newMode: ThemeMode = themeMode === 'light' ? 'dark' : 'light';
    await setThemeMode(newMode);
  };

  // Siempre devolver un tema válido, incluso durante la carga
  const theme = useMemo(() => {
    return themeMode === 'dark' ? darkTheme : lightTheme;
  }, [themeMode]);

  const isDark = themeMode === 'dark';

  // Asegurar que siempre hay valores válidos
  const currentTheme = theme || lightTheme;
  const currentColors = currentTheme.colors || lightColors;

  return {
    theme: currentTheme,
    colors: currentColors,
    themeMode,
    isDark,
    toggleTheme,
    setThemeMode,
    isLoading,
  };
};

