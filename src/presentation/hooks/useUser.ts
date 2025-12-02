import { useState, useEffect, useCallback } from 'react';
import { User } from '../../domain/entities';
import { GetUserByIdUseCase, GetUserByAuthIdUseCase, GetUserByEmailUseCase } from '../../domain/usecases';

// Re-exportar para compatibilidad
export type { GetUserByIdUseCase, GetUserByAuthIdUseCase };

/**
 * Hook para obtener un usuario por ID (_id) o por auth_id
 * Acepta tanto GetUserByIdUseCase como GetUserByAuthIdUseCase
 */
export const useUser = (
  getUserUseCase: GetUserByIdUseCase | GetUserByAuthIdUseCase,
  userId: string | null
) => {
  const [user, setUser] = useState<User | null>(null);
  const [loading, setLoading] = useState<boolean>(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (userId && userId.trim() !== '') {
      loadUser();
    } else {
      setUser(null);
      setLoading(false);
    }
  }, [userId, loadUser]);

  const loadUser = useCallback(async () => {
    if (!userId) return;
    try {
      setLoading(true);
      setError(null);
      const userData = await getUserUseCase.execute(userId);
      setUser(userData);
      // Si no se encuentra el usuario, no es necesariamente un error
      // Puede ser que el usuario no exista en la tabla users (ej: creador de curso eliminado)
      if (!userData) {
        console.log('ℹ️ Usuario no encontrado con ID:', userId, '(puede que no exista en la tabla users)');
      }
    } catch (err) {
      // Manejar errores 401 (Unauthorized) silenciosamente - probablemente el usuario cerró sesión
      const errorMessage = err instanceof Error ? err.message : 'Error al cargar el usuario';
      if (errorMessage.includes('401') || errorMessage.includes('Unauthorized')) {
        // Error 401 significa que el token no es válido (probablemente después de logout)
        // No establecer error ni loguear, solo retornar null
        setUser(null);
        if (__DEV__) {
          console.log('ℹ️ Error 401 al cargar usuario (token inválido o usuario no autenticado)');
        }
      } else if (!errorMessage.includes('no encontrado') && !errorMessage.includes('not found')) {
        // Solo establecer error si es un error real de conexión/API (no 401, no "no encontrado")
        setError(errorMessage);
      } else {
        console.log('ℹ️ Usuario no encontrado:', errorMessage);
      }
    } finally {
      setLoading(false);
    }
  }, [userId, getUserUseCase]);

  return {
    user,
    loading,
    error,
    refresh: loadUser,
  };
};

/**
 * Hook para obtener un usuario por email
 */
export const useUserByEmail = (getUserByEmailUseCase: GetUserByEmailUseCase, email: string | null) => {
  const [user, setUser] = useState<User | null>(null);
  const [loading, setLoading] = useState<boolean>(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (email) {
      loadUser();
    } else {
      setUser(null);
    }
  }, [email]);

  const loadUser = async () => {
    if (!email) return;
    try {
      setLoading(true);
      setError(null);
      const userData = await getUserByEmailUseCase.execute(email);
      setUser(userData);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Error al cargar el usuario');
    } finally {
      setLoading(false);
    }
  };

  return {
    user,
    loading,
    error,
    refresh: loadUser,
  };
};

