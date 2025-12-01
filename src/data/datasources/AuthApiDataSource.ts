import { IAuthDataSource } from './IAuthDataSource';
import { LoginRequest, SignupRequest, RefreshTokenRequest, AuthResponse } from '../../domain/entities';

/**
 * Implementación de fuente de datos para autenticación usando API REST
 */
export class AuthApiDataSource implements IAuthDataSource {
  private baseUrl: string;
  private dbName: string;

  constructor(baseUrl: string, dbName: string) {
    this.baseUrl = baseUrl;
    this.dbName = dbName;
  }

  async login(credentials: LoginRequest): Promise<AuthResponse> {
    const response = await fetch(`${this.baseUrl}/${this.dbName}/login`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        email: credentials.email,
        password: credentials.password,
      }),
    });

    if (!response.ok) {
      const errorText = await response.text();
      throw new Error(`Error al iniciar sesión: ${errorText || response.statusText}`);
    }

    const data = await response.json();
    return data;
  }

  async signup(userData: SignupRequest): Promise<AuthResponse> {
    const response = await fetch(`${this.baseUrl}/${this.dbName}/signup-direct`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        email: userData.email,
        password: userData.password,
        name: userData.name,
      }),
    });

    if (!response.ok) {
      const errorText = await response.text();
      throw new Error(`Error al registrar el usuario: ${errorText || response.statusText}`);
    }

    const data = await response.json();
    return data;
  }

  async refreshToken(refreshTokenData: RefreshTokenRequest): Promise<AuthResponse> {
    const response = await fetch(`${this.baseUrl}/${this.dbName}/refresh-token`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        refreshToken: refreshTokenData.refreshToken,
      }),
    });

    if (!response.ok) {
      const errorText = await response.text();
      throw new Error(`Error al refrescar el token: ${errorText || response.statusText}`);
    }

    const data = await response.json();
    return data;
  }

  async logout(accessToken: string): Promise<boolean> {
    const response = await fetch(`${this.baseUrl}/${this.dbName}/logout`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${accessToken}`,
      },
    });

    return response.ok;
  }

  async verifyToken(accessToken: string): Promise<boolean> {
    const response = await fetch(`${this.baseUrl}/${this.dbName}/verify-token`, {
      method: 'GET',
      headers: {
        Authorization: `Bearer ${accessToken}`,
      },
    });

    return response.ok;
  }
}

