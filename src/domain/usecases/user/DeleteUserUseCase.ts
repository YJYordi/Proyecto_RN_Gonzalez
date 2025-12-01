import { IUserRepository } from '../../repositories';

/**
 * Caso de uso: Eliminar un usuario
 */
export class DeleteUserUseCase {
  constructor(private userRepository: IUserRepository) {}

  async execute(id: string): Promise<boolean> {
    return await this.userRepository.delete(id);
  }
}

