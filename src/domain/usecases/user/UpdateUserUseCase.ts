import { User } from '../../entities';
import { IUserRepository } from '../../repositories';

/**
 * Caso de uso: Actualizar un usuario
 */
export class UpdateUserUseCase {
  constructor(private userRepository: IUserRepository) {}

  async execute(id: string, user: Partial<User>): Promise<User> {
    return await this.userRepository.update(id, user);
  }
}

