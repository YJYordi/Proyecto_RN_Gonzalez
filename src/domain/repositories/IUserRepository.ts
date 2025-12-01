import { User } from '../entities';

/**
 * Interfaz del repositorio de Usuarios
 * Define los contratos para las operaciones de usuarios
 */
export interface IUserRepository {
  /**
   * Obtiene un usuario por su ID (_id de la tabla)
   */
  getById(id: string): Promise<User | null>;

  /**
   * Obtiene un usuario por su auth_id (ID del sistema de autenticación de ROBLE)
   */
  getByAuthId(authId: string): Promise<User | null>;

  /**
   * Obtiene un usuario por su email
   */
  getByEmail(email: string): Promise<User | null>;

  /**
   * Crea un nuevo usuario
   */
  create(user: Omit<User, '_id' | 'created_at'> | User): Promise<User>;

  /**
   * Actualiza un usuario existente
   */
  update(id: string, user: Partial<User>): Promise<User>;

  /**
   * Elimina un usuario
   */
  delete(id: string): Promise<boolean>;
}

