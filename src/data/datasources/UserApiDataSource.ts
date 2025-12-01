import { IUserDataSource } from './IUserDataSource';
import { DatabaseService } from '../../infrastructure/api/databaseService';

/**
 * Implementación de fuente de datos para usuarios usando API REST de ROBLE
 */
export class UserApiDataSource implements IUserDataSource {
  private databaseService: DatabaseService;

  constructor(databaseService: DatabaseService) {
    this.databaseService = databaseService;
  }

  /**
   * Establece el token de autenticación
   */
  setAuthToken(token: string) {
    this.databaseService.setAuthToken(token);
  }

  async getById(id: string): Promise<any | null> {
    console.log('🔍 UserApiDataSource.getById - Buscando usuario con _id:', id);
    console.log('🔍 UserApiDataSource.getById - Stack trace:', new Error().stack);
    try {
      const users = await this.databaseService.read('users', { _id: id });
      console.log('🔍 UserApiDataSource.getById - Resultado de la búsqueda:', {
        encontrados: users.length,
        usuarios: users.map((u: any) => ({ _id: u._id, auth_id: u.auth_id, name: u.name, email: u.email }))
      });
      
      if (users.length > 0) {
        console.log('✅ Usuario encontrado:', (users[0] as any).name, 'ID:', (users[0] as any)._id);
        return users[0] as any;
      } else {
        // Si el ID parece ser un UUID (auth_id), sugerir usar getByAuthId
        const isUUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(id);
        if (isUUID) {
          // No mostrar warning, solo log informativo
          console.log('ℹ️ No se encontró usuario con _id:', id, '(parece ser un UUID/auth_id, pero se buscó como _id)');
        } else {
          // Solo log informativo, no warning
          console.log('ℹ️ No se encontró usuario con _id:', id);
        }
        return null;
      }
    } catch (error: any) {
      console.error('❌ Error en UserApiDataSource.getById:', error.message);
      throw error;
    }
  }

  async getByAuthId(authId: string): Promise<any | null> {
    console.log('🔍 UserApiDataSource.getByAuthId - Buscando usuario con auth_id:', authId);
    try {
      const users = await this.databaseService.read('users', { auth_id: authId });
      console.log('🔍 UserApiDataSource.getByAuthId - Resultado de la búsqueda:', {
        encontrados: users.length,
        usuarios: users.map((u: any) => ({ _id: u._id, auth_id: u.auth_id, name: u.name, email: u.email }))
      });
      
      if (users.length > 0) {
        console.log('✅ Usuario encontrado por auth_id:', (users[0] as any).name, 'auth_id:', (users[0] as any).auth_id, '_id:', (users[0] as any)._id);
        return users[0];
      } else {
        // No mostrar warning si es una búsqueda normal (el usuario puede no existir aún)
        // Esto es normal cuando se busca el creador de un curso que puede no estar en users
        // Solo log informativo en modo debug
        if (__DEV__) {
          console.log('ℹ️ Usuario no encontrado con auth_id:', authId, '(puede que no exista en la tabla users)');
        }
        return null;
      }
    } catch (error: any) {
      // Si es un error 401 (Unauthorized), es probable que el usuario haya cerrado sesión
      // No lanzar el error, solo retornar null silenciosamente
      if (error.message && (error.message.includes('401') || error.message.includes('Unauthorized'))) {
        if (__DEV__) {
          console.log('ℹ️ Error 401 en getByAuthId (usuario no autenticado o token inválido):', authId);
        }
        return null;
      }
      // Para otros errores, loguear pero no lanzar si es un error de autenticación
      if (__DEV__) {
        console.error('❌ Error en UserApiDataSource.getByAuthId:', error.message);
      }
      // Solo lanzar errores que no sean de autenticación
      if (!error.message || (!error.message.includes('401') && !error.message.includes('Unauthorized'))) {
        throw error;
      }
      return null;
    }
  }

  async getByEmail(email: string): Promise<any | null> {
    const users = await this.databaseService.read('users', { email });
    return users.length > 0 ? users[0] : null;
  }

  async create(user: any): Promise<any> {
    // Si el usuario tiene _id, lo incluimos en el insert para usar ese ID específico
    const userToInsert = { ...user };
    const inserted = await this.databaseService.insert('users', [userToInsert]);
    if (inserted.length === 0) {
      throw new Error('No se pudo crear el usuario');
    }
    return inserted[0];
  }

  async update(id: string, user: any): Promise<any> {
    return await this.databaseService.update('users', '_id', id, user);
  }

  async delete(id: string): Promise<boolean> {
    try {
      await this.databaseService.delete('users', '_id', id);
      return true;
    } catch (error) {
      return false;
    }
  }
}
