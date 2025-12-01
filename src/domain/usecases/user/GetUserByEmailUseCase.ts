import { User } from '../../entities';
import { IUserRepository } from '../../repositories';

/**
 * Caso de uso: Obtener un usuario por su email
 */
export class GetUserByEmailUseCase {
  constructor(private userRepository: IUserRepository) {}

  async execute(email: string): Promise<User | null> {
    return await this.userRepository.getByEmail(email);
  }
}

