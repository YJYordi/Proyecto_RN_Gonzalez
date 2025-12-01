import { SignupRequest, AuthResponse } from '../../entities';
import { IAuthRepository } from '../../repositories';

/**
 * Caso de uso: Registrar un nuevo usuario
 */
export class SignupUseCase {
  constructor(private authRepository: IAuthRepository) {}

  async execute(userData: SignupRequest): Promise<AuthResponse> {
    return await this.authRepository.signup(userData);
  }
}

