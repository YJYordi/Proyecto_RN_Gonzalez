import { User } from '../../entities';
import { IUserRepository } from '../../repositories';

/**
 * Caso de uso: Obtener un usuario por su auth_id (ID del sistema de autenticación de ROBLE)
 */
export class GetUserByAuthIdUseCase {
  constructor(private userRepository: IUserRepository) {}

  async execute(authId: string): Promise<User | null> {
    return await this.userRepository.getByAuthId(authId);
  }
}

