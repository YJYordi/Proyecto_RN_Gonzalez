/**
 * Interceptor para manejar errores de autenticación y refrescar tokens automáticamente
 */
export class ApiInterceptor {
  private static refreshTokenCallback: (() => Promise<string>) | null = null;
  private static clearTokensCallback: (() => Promise<void>) | null = null;
  private static isRefreshing = false;
  private static refreshPromise: Promise<string | void> | null = null;

  /**
   * Inicializa el interceptor con callbacks para manejar tokens
   */
  static initialize(
    refreshTokenCallback: () => Promise<string>,
    clearTokensCallback: () => Promise<void>
  ) {
    this.refreshTokenCallback = refreshTokenCallback;
    this.clearTokensCallback = clearTokensCallback;
  }

  /**
   * Maneja errores HTTP y refresca tokens si es necesario
   */
  static async handleError(error: Error, retryRequest: () => Promise<any>): Promise<any> {
    // Verificar si es un error 401 (Unauthorized)
    if (error.message.includes('401') || error.message.includes('Unauthorized')) {
      if (!this.isRefreshing) {
        this.isRefreshing = true;
        this.refreshPromise = this.refreshToken();
      }

      try {
        await this.refreshPromise;
        // Reintentar la petición original
        return await retryRequest();
      } catch (refreshError) {
        // Si falla el refresh, limpiar tokens
        if (this.clearTokensCallback) {
          await this.clearTokensCallback();
        }
        throw refreshError;
      } finally {
        this.isRefreshing = false;
        this.refreshPromise = null;
      }
    }

    // Si no es un error 401, lanzar el error original
    throw error;
  }

  /**
   * Refresca el token usando el callback proporcionado
   */
  private static async refreshToken(): Promise<string> {
    if (!this.refreshTokenCallback) {
      throw new Error('Interceptor no inicializado. Llama a initialize() primero.');
    }

    try {
      return await this.refreshTokenCallback();
    } catch (error) {
      // Si falla el refresh, limpiar tokens
      if (this.clearTokensCallback) {
        await this.clearTokensCallback();
      }
      throw error;
    }
  }
}

