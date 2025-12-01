import { IAuthRepository } from '../../repositories';

/**
 * Caso de uso: Cerrar sesión
 */
export class LogoutUseCase {
  constructor(private authRepository: IAuthRepository) {}

  async execute(accessToken: string): Promise<boolean> {
    return await this.authRepository.logout(accessToken);
  }
}

