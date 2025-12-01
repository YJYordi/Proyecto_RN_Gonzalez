/**
 * Entidad de Autenticación
 * Representa la respuesta de autenticación del sistema
 */
export interface AuthResponse {
  accessToken: string;
  refreshToken: string;
}

/**
 * Entidad de Login Request
 * Representa los datos necesarios para iniciar sesión
 */
export interface LoginRequest {
  email: string;
  password: string;
}

/**
 * Entidad de Signup Request
 * Representa los datos necesarios para registrar un usuario
 */
export interface SignupRequest {
  email: string;
  password: string;
  name: string;
}

/**
 * Entidad de Refresh Token Request
 * Representa los datos necesarios para refrescar el token
 */
export interface RefreshTokenRequest {
  refreshToken: string;
}

