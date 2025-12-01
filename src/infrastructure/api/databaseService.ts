import { ApiClient } from './apiClient';
import { AppConfig } from '../config/appConfig';

/**
 * Servicio base para operaciones de base de datos usando el patrón genérico de ROBLE
 */
export class DatabaseService {
  private apiClient: ApiClient;
  private dbName: string;

  constructor(apiClient: ApiClient) {
    this.apiClient = apiClient;
    this.dbName = AppConfig.auth.dbName;
  }

  /**
   * Establece el token de autenticación
   */
  setAuthToken(token: string) {
    if (!token) {
      console.warn('Intento de establecer un token vacío en DatabaseService');
      return;
    }
    console.log('Estableciendo token en DatabaseService');
    this.apiClient.setAuthToken(token);
  }

  /**
   * Limpia el token de autenticación
   */
  clearAuthToken() {
    this.apiClient.clearAuthToken();
  }

  /**
   * Inserta registros en una tabla
   */
  async insert<T>(tableName: string, records: Partial<T>[]): Promise<T[]> {
    console.log('DatabaseService.insert:', {
      tableName,
      recordsCount: records.length,
      dbName: this.dbName,
      endpoint: `/${this.dbName}/insert`,
    });
    
    const response = await this.apiClient.post<{ inserted: T[]; skipped: any[] }>(
      `/${this.dbName}/insert`,
      {
        tableName,
        records,
      }
    );
    
    console.log('DatabaseService.insert response:', {
      insertedCount: response.inserted?.length || 0,
      skippedCount: response.skipped?.length || 0,
    });
    
    if (!response.inserted || response.inserted.length === 0) {
      console.error('No se insertaron registros. Respuesta completa:', response);
      throw new Error('No se pudo insertar el registro. Verifica los datos y el token de autenticación.');
    }
    
    return response.inserted;
  }

  /**
   * Lee registros de una tabla con filtros opcionales
   */
  async read<T>(tableName: string, filters?: Record<string, any>): Promise<T[]> {
    const params: Record<string, string> = {
      tableName,
    };

    if (filters) {
      Object.keys(filters).forEach((key) => {
        if (filters[key] !== undefined && filters[key] !== null) {
          params[key] = String(filters[key]);
        }
      });
    }

    return await this.apiClient.get<T[]>(`/${this.dbName}/read`, params);
  }

  /**
   * Actualiza un registro en una tabla
   */
  async update<T>(
    tableName: string,
    idColumn: string,
    idValue: string,
    updates: Partial<T>
  ): Promise<T> {
    return await this.apiClient.put<T>(`/${this.dbName}/update`, {
      tableName,
      idColumn,
      idValue,
      updates,
    });
  }

  /**
   * Elimina un registro de una tabla
   */
  async delete<T>(
    tableName: string,
    idColumn: string,
    idValue: string
  ): Promise<T> {
    return await this.apiClient.delete<T>(`/${this.dbName}/delete`, {
      tableName,
      idColumn,
      idValue,
    });
  }
}

