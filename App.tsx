import React, { useEffect } from 'react';
import { StatusBar } from 'expo-status-bar';
import { NavigationContainer } from '@react-navigation/native';
import { View, ActivityIndicator } from 'react-native';
import { ThemeProvider, useTheme } from './src/presentation/hooks/ThemeContext';
import { AuthProvider, useAuth } from './src/presentation/auth/AuthContext';
import { AppNavigator } from './src/presentation/navigation/AppNavigator';
import { ApiInterceptor } from './src/infrastructure/api/apiInterceptor';
import { AuthService } from './src/infrastructure/auth/authService';
import { DIContainer } from './src/di/container';
import { PermissionService } from './src/infrastructure/permissions/permissionService';

const AppContent: React.FC = () => {
  const { theme, isDark, isLoading: themeLoading } = useTheme();
  const { isLoading: authLoading } = useAuth();

  if (themeLoading || authLoading) {
    return (
      <View style={{ flex: 1, justifyContent: 'center', alignItems: 'center', backgroundColor: theme?.colors?.background || '#ffffff' }}>
        <ActivityIndicator size="large" color={theme?.colors?.primary || '#6200ee'} />
      </View>
    );
  }

  if (!theme || !theme.colors) {
    return (
      <View style={{ flex: 1, justifyContent: 'center', alignItems: 'center', backgroundColor: '#ffffff' }}>
        <ActivityIndicator size="large" color="#6200ee" />
      </View>
    );
  }

  return (
    <NavigationContainer
      theme={{
        dark: isDark || false,
        colors: {
          primary: theme.colors.primary || '#6200ee',
          background: theme.colors.background || '#ffffff',
          card: theme.colors.surface || '#ffffff',
          text: theme.colors.onSurface || '#000000',
          border: theme.colors.outline || '#e0e0e0',
          notification: theme.colors.error || '#b00020',
        },
      }}
    >
      <AppNavigator />
      <StatusBar style={isDark ? 'light' : 'dark'} />
    </NavigationContainer>
  );
};

export default function App() {
  useEffect(() => {
    // Inicializar el interceptor de API con callbacks para evitar dependencias circulares
    const authService = new AuthService();
    const container = DIContainer.getInstance();

    const refreshTokenCallback = async () => {
      const refreshToken = await authService.getRefreshToken();
      if (!refreshToken) {
        throw new Error('No hay refresh token disponible');
      }

      const response = await container.refreshTokenUseCase.execute({
        refreshToken,
      });

      await authService.saveTokens(response.accessToken, response.refreshToken);
      container.setAuthToken(response.accessToken);
      return response.accessToken;
    };

    const clearTokensCallback = async () => {
      await authService.clearTokens();
      container.clearAuthToken();
    };

    ApiInterceptor.initialize(refreshTokenCallback, clearTokensCallback);

    // Solicitar permisos de ubicación y trabajo en segundo plano
    const requestPermissions = async () => {
      try {
        // Solicitar permisos de ubicación cuando la app está en uso
        await PermissionService.requestLocationPermission();
        
        // Solicitar permisos de ubicación en segundo plano
        await PermissionService.requestBackgroundLocationPermission();
      } catch (error) {
        console.error('Error requesting permissions:', error);
      }
    };

    // Solicitar permisos después de un pequeño delay para que la app se inicialice
    const timeoutId = setTimeout(() => {
      requestPermissions();
    }, 1000);

    return () => {
      clearTimeout(timeoutId);
    };
  }, []);

              return (
                <ThemeProvider>
                  <AuthProvider>
                    <AppContent />
                  </AuthProvider>
                </ThemeProvider>
              );
}

