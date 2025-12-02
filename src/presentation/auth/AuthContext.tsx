import React, { createContext, useContext, useState, useEffect, ReactNode } from 'react';
import { AuthService } from '../../infrastructure/auth/authService';
import { DIContainer } from '../../di/container';
import { AuthResponse } from '../../domain/entities';
import { getUserIdFromToken } from '../../infrastructure/utils/jwtUtils';
import { StorageService } from '../../infrastructure/storage/StorageService';

interface AuthContextType {
  isAuthenticated: boolean;
  isLoading: boolean;
  userId: string | null;
  user: any | null;
  login: (email: string, password: string) => Promise<void>;
  signup: (email: string, password: string, name: string) => Promise<void>;
  logout: () => Promise<void>;
  refreshToken: () => Promise<void>;
  refreshUser: () => Promise<void>;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

interface AuthProviderProps {
  children: ReactNode;
}

export const AuthProvider: React.FC<AuthProviderProps> = ({ children }) => {
  const [isAuthenticated, setIsAuthenticated] = useState(false);
  const [isLoading, setIsLoading] = useState(true);
  const [userId, setUserId] = useState<string | null>(null);
  const [user, setUser] = useState<any | null>(null);
  const authService = new AuthService();
  const container = DIContainer.getInstance();

  // Cargar token al iniciar la app
  useEffect(() => {
    initializeAuth();
  }, []);

  const loadUserFromToken = async (token: string, email?: string, name?: string) => {
    const authIdFromToken = getUserIdFromToken(token);
    console.log('🔍 loadUserFromToken - auth_id extraído del token:', authIdFromToken);
    
    if (authIdFromToken) {
      setUserId(authIdFromToken);
      try {
        // Buscar el usuario por auth_id (ID del sistema de autenticación de ROBLE)
        console.log('🔍 Buscando usuario en la tabla users con auth_id:', authIdFromToken);
        let userData = await container.getUserByAuthIdUseCase.execute(authIdFromToken);
        
        if (userData) {
          // Usuario existe, cargarlo
          setUser(userData);
          console.log('✅ Usuario cargado desde la API:', userData.name, 'auth_id:', userData.auth_id, '_id:', userData._id);
        } else {
          // Usuario no existe en la tabla users, crearlo
          console.log('ℹ️ Usuario no existe en la tabla users, creándolo...');
          if (email && name) {
            try {
              const userToCreate = {
                auth_id: authIdFromToken,
                email,
                name,
                created_at: new Date(),
              };
              console.log('🔍 Creando usuario en la tabla users:', userToCreate);
              userData = await container.createUserUseCase.execute(userToCreate);
              setUser(userData);
              console.log('✅ Usuario creado en la tabla users:', 'auth_id:', userData.auth_id, '_id:', userData._id, 'name:', userData.name);
            } catch (createError: any) {
              console.error('❌ Error al crear usuario en tabla users:', createError.message);
              setUser(null);
            }
          } else {
            console.warn('⚠️ Usuario no encontrado y no se proporcionaron email/name para crearlo');
            setUser(null);
          }
        }
      } catch (error: any) {
        console.error('❌ Error al cargar/crear usuario desde la API:', error);
        console.error('❌ Detalles del error:', error.message, error.stack);
        setUser(null);
      }
    } else {
      console.error('❌ No se pudo extraer auth_id del token');
    }
  };

  const initializeAuth = async () => {
    try {
      const token = await authService.getAccessToken();
      if (token) {
        // Verificar si el token es válido
        const isValid = await container.verifyTokenUseCase.execute(token);
        if (isValid) {
          container.setAuthToken(token);
          setIsAuthenticated(true);
          // Al inicializar, solo intentar cargar el usuario si existe
          // No crear uno nuevo porque no tenemos email/name en este punto
          const authIdFromToken = getUserIdFromToken(token);
          if (authIdFromToken) {
            setUserId(authIdFromToken);
            try {
              const userData = await container.getUserByAuthIdUseCase.execute(authIdFromToken);
              if (userData) {
                setUser(userData);
                console.log('✅ Usuario cargado al inicializar:', userData.name);
              } else {
                // Usuario no existe en users, pero tiene token válido
                // Esto es normal si el usuario hizo signup pero aún no hizo login
                console.log('ℹ️ Usuario autenticado pero no existe en tabla users. Debe hacer login para crear su registro.');
                setUser(null);
              }
            } catch (error) {
              console.error('Error al cargar usuario al inicializar:', error);
              setUser(null);
            }
          }
        } else {
          // Intentar refrescar el token
          const refreshToken = await authService.getRefreshToken();
          if (refreshToken) {
            try {
              await refreshTokenInternal(refreshToken);
            } catch (error) {
              // Si falla el refresh, limpiar tokens
              await authService.clearTokens();
            }
          }
        }
      }
    } catch (error) {
      console.error('Error al inicializar autenticación:', error);
      await authService.clearTokens();
    } finally {
      setIsLoading(false);
    }
  };

  const refreshTokenInternal = async (refreshToken: string) => {
    const response = await container.refreshTokenUseCase.execute({ refreshToken });
    await authService.saveTokens(response.accessToken, response.refreshToken);
    container.setAuthToken(response.accessToken);
    setIsAuthenticated(true);
    await loadUserFromToken(response.accessToken);
  };

  const login = async (email: string, password: string) => {
    try {
      const response = await container.loginUseCase.execute({ email, password });
      
      // Verificar que los tokens existan
      if (!response.accessToken) {
        console.error('Respuesta de login sin accessToken:', response);
        throw new Error('El servidor no devolvió un token de acceso');
      }
      
      console.log('Tokens recibidos:', {
        hasAccessToken: !!response.accessToken,
        hasRefreshToken: !!response.refreshToken,
        accessTokenLength: response.accessToken?.length || 0,
      });
      
      await authService.saveTokens(response.accessToken, response.refreshToken || '');
      container.setAuthToken(response.accessToken);
      setIsAuthenticated(true);
      
      // Intentar obtener el name guardado durante signup
      const storage = new StorageService();
      let userName = await storage.getItem('pending_user_name');
      const pendingEmail = await storage.getItem('pending_user_email');
      
      // Si el email coincide con el pending, usar el name guardado
      if (pendingEmail === email && userName) {
        // Limpiar los datos temporales
        await storage.removeItem('pending_user_name');
        await storage.removeItem('pending_user_email');
      } else {
        // Si no hay name guardado, usar el email como name temporal
        userName = email.split('@')[0];
      }
      
      // Cargar o crear el usuario en la tabla users
      await loadUserFromToken(response.accessToken, email, userName);
    } catch (error: any) {
      // No loguear el error técnico completo, solo procesarlo
      // El error será manejado en la pantalla de login con mensajes amigables
      const errorMessage = error?.message || 'Error al iniciar sesión';
      throw new Error(errorMessage);
    }
  };

  const signup = async (email: string, password: string, name: string) => {
    try {
      // 1. Hacer signup (signup-direct NO devuelve tokens, solo mensaje de éxito)
      // El usuario debe hacer login después para obtener tokens y crear su registro en users
      const response = await container.signupUseCase.execute({ email, password, name });
      
      // signup-direct de ROBLE no devuelve tokens, solo un mensaje
      // No guardamos tokens aquí porque no existen
      console.log('✅ Signup exitoso. El usuario debe hacer login para obtener tokens y crear su registro en la tabla users.');
      
      // Guardar el name y email temporalmente para usarlo en el login
      // Esto nos permite crear el usuario con el name correcto cuando haga login
      const storage = new StorageService();
      await storage.setItem('pending_user_name', name);
      await storage.setItem('pending_user_email', email);
      
      // NO establecemos isAuthenticated ni cargamos usuario aquí
      // El usuario será redirigido a login
    } catch (error: any) {
      // No loguear el error técnico completo, solo procesarlo
      // El error será manejado en la pantalla de signup con mensajes amigables
      const errorMessage = error?.message || 'Error al registrar usuario';
      throw new Error(errorMessage);
    }
  };

  const logout = async () => {
    try {
      const token = await authService.getAccessToken();
      if (token) {
        await container.logoutUseCase.execute(token);
      }
    } catch (error) {
      console.error('Error al cerrar sesión:', error);
    } finally {
      await authService.clearTokens();
      container.clearAuthToken();
      setIsAuthenticated(false);
      setUserId(null);
      setUser(null);
    }
  };

  const refreshToken = async () => {
    try {
      const refreshTokenValue = await authService.getRefreshToken();
      if (!refreshTokenValue) {
        throw new Error('No hay refresh token disponible');
      }
      await refreshTokenInternal(refreshTokenValue);
    } catch (error: any) {
      // Si falla el refresh, hacer logout
      await logout();
      throw new Error(error.message || 'Error al refrescar el token');
    }
  };

  const refreshUser = async () => {
    if (!userId) return;
    try {
      const userData = await container.getUserByAuthIdUseCase.execute(userId);
      if (userData) {
        setUser(userData);
      }
    } catch (error) {
      console.error('Error refreshing user:', error);
    }
  };

  return (
    <AuthContext.Provider
      value={{
        isAuthenticated,
        isLoading,
        userId,
        user,
        login,
        signup,
        logout,
        refreshToken,
        refreshUser,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = (): AuthContextType => {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error('useAuth debe ser usado dentro de un AuthProvider');
  }
  return context;
};

