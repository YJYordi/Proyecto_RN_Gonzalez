import { User } from '../../entities';
import { IUserRepository } from '../../repositories';

/**
 * Caso de uso: Crear un nuevo usuario
 */
export class CreateUserUseCase {
  constructor(private userRepository: IUserRepository) {}

  async execute(userData: Omit<User, '_id' | 'created_at'> | User): Promise<User> {
    // Permite crear usuario con o sin _id (útil cuando queremos usar el _id del token JWT)
    return await this.userRepository.create(userData);
  }
}

