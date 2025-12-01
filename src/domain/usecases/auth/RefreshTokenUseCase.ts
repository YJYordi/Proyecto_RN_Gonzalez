import { RefreshTokenRequest, AuthResponse } from '../../entities';
import { IAuthRepository } from '../../repositories';

/**
 * Caso de uso: Refrescar el access token
 */
export class RefreshTokenUseCase {
  constructor(private authRepository: IAuthRepository) {}

  async execute(refreshTokenData: RefreshTokenRequest): Promise<AuthResponse> {
    return await this.authRepository.refreshToken(refreshTokenData);
  }
}

