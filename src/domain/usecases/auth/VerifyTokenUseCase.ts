import { IAuthRepository } from '../../repositories';

/**
 * Caso de uso: Verificar si el token es válido
 */
export class VerifyTokenUseCase {
  constructor(private authRepository: IAuthRepository) {}

  async execute(accessToken: string): Promise<boolean> {
    return await this.authRepository.verifyToken(accessToken);
  }
}

