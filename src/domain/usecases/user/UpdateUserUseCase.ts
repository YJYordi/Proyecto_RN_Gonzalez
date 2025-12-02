import { User } from '../../entities';
import { IUserRepository } from '../../repositories';

/**
 * Caso de uso: Actualizar un usuario
 */
export class UpdateUserUseCase {
  constructor(private userRepository: IUserRepository) {}

  async execute(id: string, user: Partial<User>): Promise<User> {
    // Validar que el ID no esté vacío
    if (!id || !id.trim()) {
      throw new Error('El ID del usuario es requerido');
    }

    // Validar nombre si se está actualizando
    if (user.name !== undefined) {
      if (!user.name || !user.name.trim()) {
        throw new Error('El nombre del usuario no puede estar vacío');
      }
      if (user.name.trim().length > 200) {
        throw new Error('El nombre del usuario no puede exceder 200 caracteres');
      }
    }

    // Validar email si se está actualizando
    if (user.email !== undefined) {
      if (!user.email || !user.email.trim()) {
        throw new Error('El email del usuario no puede estar vacío');
      }
      // Validar formato de email
      const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
      if (!emailRegex.test(user.email.trim())) {
        throw new Error('El formato del email no es válido');
      }
    }

    return await this.userRepository.update(id, user);
  }
}

