import { User } from '../../entities';
import { IUserRepository } from '../../repositories';

/**
 * Caso de uso: Obtener un usuario por su ID
 */
export class GetUserByIdUseCase {
  constructor(private userRepository: IUserRepository) {}

  async execute(id: string): Promise<User | null> {
    return await this.userRepository.getById(id);
  }
}

