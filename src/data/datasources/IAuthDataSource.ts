import { LoginRequest, SignupRequest, RefreshTokenRequest, AuthResponse } from '../../domain/entities';

/**
 * Interfaz de fuente de datos para autenticación
 * Define cómo se obtienen los datos desde la API
 */
export interface IAuthDataSource {
  /**
   * Inicia sesión con email y contraseña
   */
  login(credentials: LoginRequest): Promise<AuthResponse>;

  /**
   * Registra un nuevo usuario
   */
  signup(userData: SignupRequest): Promise<AuthResponse>;

  /**
   * Refresca el access token usando el refresh token
   */
  refreshToken(refreshTokenData: RefreshTokenRequest): Promise<AuthResponse>;

  /**
   * Cierra la sesión del usuario
   */
  logout(accessToken: string): Promise<boolean>;

  /**
   * Verifica si el access token es válido
   */
  verifyToken(accessToken: string): Promise<boolean>;
}

