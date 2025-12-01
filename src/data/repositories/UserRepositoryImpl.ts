import { User } from '../../domain/entities';
import { IUserRepository } from '../../domain/repositories';
import { IUserDataSource } from '../datasources/IUserDataSource';
import { UserModel } from '../models';

/**
 * Implementación del repositorio de usuarios
 * Conecta el dominio con la capa de datos
 */
export class UserRepositoryImpl implements IUserRepository {
  constructor(private dataSource: IUserDataSource) {}

  async getById(id: string): Promise<User | null> {
    console.log('🔍 UserRepositoryImpl.getById - Llamado con id:', id);
    console.log('🔍 UserRepositoryImpl.getById - Stack trace:', new Error().stack);
    // Si el ID parece ser un UUID (auth_id), advertir
    const isUUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(id);
    if (isUUID) {
      console.warn('⚠️ UserRepositoryImpl.getById - Se está buscando por _id pero el ID parece ser un UUID (auth_id).');
      console.warn('⚠️ ¿Deberías usar getByAuthId en su lugar?');
    }
    const data = await this.dataSource.getById(id);
    if (!data) return null;
    return UserModel.fromJSON(data);
  }

  async getByAuthId(authId: string): Promise<User | null> {
    const data = await this.dataSource.getByAuthId(authId);
    if (!data) return null;
    return UserModel.fromJSON(data);
  }

  async getByEmail(email: string): Promise<User | null> {
    const data = await this.dataSource.getByEmail(email);
    if (!data) return null;
    return UserModel.fromJSON(data);
  }

  async create(user: Omit<User, '_id' | 'created_at'> | User): Promise<User> {
    // Permite crear usuario con o sin _id
    const data = await this.dataSource.create(user);
    return UserModel.fromJSON(data);
  }

  async update(id: string, user: Partial<User>): Promise<User> {
    const data = await this.dataSource.update(id, user);
    return UserModel.fromJSON(data);
  }

  async delete(id: string): Promise<boolean> {
    return await this.dataSource.delete(id);
  }
}

