import { LoginRequest, SignupRequest, RefreshTokenRequest, AuthResponse } from '../../domain/entities';
import { IAuthRepository } from '../../domain/repositories';
import { IAuthDataSource } from '../datasources/IAuthDataSource';
import { AuthModel } from '../models';

/**
 * Implementación del repositorio de autenticación
 * Conecta el dominio con la capa de datos
 */
export class AuthRepositoryImpl implements IAuthRepository {
  constructor(private dataSource: IAuthDataSource) {}

  async login(credentials: LoginRequest): Promise<AuthResponse> {
    const data = await this.dataSource.login(credentials);
    return AuthModel.fromJSON(data);
  }

  async signup(userData: SignupRequest): Promise<AuthResponse> {
    const data = await this.dataSource.signup(userData);
    return AuthModel.fromJSON(data);
  }

  async refreshToken(refreshTokenData: RefreshTokenRequest): Promise<AuthResponse> {
    const data = await this.dataSource.refreshToken(refreshTokenData);
    return AuthModel.fromJSON(data);
  }

  async logout(accessToken: string): Promise<boolean> {
    return await this.dataSource.logout(accessToken);
  }

  async verifyToken(accessToken: string): Promise<boolean> {
    return await this.dataSource.verifyToken(accessToken);
  }
}

