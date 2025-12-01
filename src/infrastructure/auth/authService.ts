import { StorageService } from '../storage/StorageService';
import { DIContainer } from '../../di/container';

/**
 * Servicio para gestionar la autenticación y tokens
 */
export class AuthService {
  private static readonly ACCESS_TOKEN_KEY = 'accessToken';
  private static readonly REFRESH_TOKEN_KEY = 'refreshToken';
  private storageService: StorageService;
  private container: DIContainer;

  constructor() {
    this.storageService = new StorageService();
    this.container = DIContainer.getInstance();
  }

  /**
   * Guarda los tokens después del login
   */
  async saveTokens(accessToken: string, refreshToken: string): Promise<void> {
    if (!accessToken) {
      throw new Error('No se puede guardar un token de acceso vacío');
    }
    
    console.log('Guardando tokens en AsyncStorage:', {
      accessTokenLength: accessToken.length,
      refreshTokenLength: refreshToken?.length || 0,
    });
    
    await this.storageService.setItem(AuthService.ACCESS_TOKEN_KEY, accessToken);
    if (refreshToken) {
      await this.storageService.setItem(AuthService.REFRESH_TOKEN_KEY, refreshToken);
    }
    this.updateDataSourcesToken(accessToken);
    
    // Verificar que se guardaron correctamente
    const savedToken = await this.storageService.getItem(AuthService.ACCESS_TOKEN_KEY);
    if (savedToken !== accessToken) {
      console.error('Error: El token no se guardó correctamente en AsyncStorage');
    } else {
      console.log('Token guardado correctamente en AsyncStorage');
    }
  }

  /**
   * Obtiene el access token guardado
   */
  async getAccessToken(): Promise<string | null> {
    const token = await this.storageService.getItem(AuthService.ACCESS_TOKEN_KEY);
    if (token) {
      console.log('Token recuperado de AsyncStorage, longitud:', token.length);
    } else {
      console.log('No hay token guardado en AsyncStorage');
    }
    return token;
  }

  /**
   * Obtiene el refresh token guardado
   */
  async getRefreshToken(): Promise<string | null> {
    return await this.storageService.getItem(AuthService.REFRESH_TOKEN_KEY);
  }

  /**
   * Limpia los tokens (logout)
   */
  async clearTokens(): Promise<void> {
    await this.storageService.removeItem(AuthService.ACCESS_TOKEN_KEY);
    await this.storageService.removeItem(AuthService.REFRESH_TOKEN_KEY);
    this.clearDataSourcesToken();
  }

  /**
   * Actualiza el token en todos los DataSources
   */
  private updateDataSourcesToken(token: string): void {
    this.container.setAuthToken(token);
  }

  /**
   * Limpia el token de todos los DataSources
   */
  private clearDataSourcesToken(): void {
    this.container.clearAuthToken();
  }

  /**
   * Verifica si hay un token guardado (usuario autenticado)
   */
  async isAuthenticated(): Promise<boolean> {
    const token = await this.getAccessToken();
    return token !== null && token !== '';
  }
}

