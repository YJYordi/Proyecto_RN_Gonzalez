import { AuthResponse } from '../../domain/entities';

/**
 * Modelo de datos para AuthResponse
 * Puede incluir transformaciones entre el formato de la API y las entidades del dominio
 */
export class AuthModel implements AuthResponse {
  accessToken: string;
  refreshToken: string;

  constructor(data: any) {
    this.accessToken = data.accessToken;
    this.refreshToken = data.refreshToken;
  }

  /**
   * Mapea datos desde JSON de la API a un modelo
   * La API de ROBLE puede devolver accessToken/refreshToken o access_token/refresh_token
   * Nota: signup-direct NO devuelve tokens, solo un mensaje de éxito
   */
  static fromJSON(json: any): AuthModel {
    // Intentar ambos formatos (camelCase y snake_case)
    const accessToken = json.accessToken || json.access_token || json.token;
    const refreshToken = json.refreshToken || json.refresh_token;
    
    // Si no hay accessToken, puede ser una respuesta de signup (solo mensaje)
    // En ese caso, devolvemos tokens vacíos
    if (!accessToken) {
      console.log('⚠️ Respuesta sin accessToken (probablemente signup):', json);
      return new AuthModel({
        accessToken: '',
        refreshToken: '',
      });
    }
    
    return new AuthModel({
      accessToken,
      refreshToken: refreshToken || '', // refreshToken puede ser opcional en algunos casos
    });
  }

  /**
   * Convierte el modelo a JSON para enviar a la API
   */
  toJSON(): any {
    return {
      accessToken: this.accessToken,
      refreshToken: this.refreshToken,
    };
  }
}

