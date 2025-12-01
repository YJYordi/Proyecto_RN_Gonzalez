import { LoginRequest, AuthResponse } from '../../entities';
import { IAuthRepository } from '../../repositories';

/**
 * Caso de uso: Iniciar sesión
 */
export class LoginUseCase {
  constructor(private authRepository: IAuthRepository) {}

  async execute(credentials: LoginRequest): Promise<AuthResponse> {
    return await this.authRepository.login(credentials);
  }
}

