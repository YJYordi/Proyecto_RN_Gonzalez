import { IActivityDataSource } from './IActivityDataSource';
import { DatabaseService } from '../../infrastructure/api/databaseService';

/**
 * Implementación de fuente de datos para actividades usando API REST de ROBLE
 */
export class ActivityApiDataSource implements IActivityDataSource {
  private databaseService: DatabaseService;

  constructor(databaseService: DatabaseService) {
    this.databaseService = databaseService;
  }

  /**
   * Establece el token de autenticación
   */
  setAuthToken(token: string) {
    this.databaseService.setAuthToken(token);
  }

  async getByCategoryId(categoryId: string): Promise<any[]> {
    return await this.databaseService.read('activities', { category_id: categoryId });
  }

  async getById(id: string): Promise<any | null> {
    const activities = await this.databaseService.read('activities', { _id: id });
    return activities.length > 0 ? activities[0] : null;
  }

  async create(activity: any): Promise<any> {
    // Agregar created_at si no está presente
    const activityWithTimestamp = {
      ...activity,
      created_at: activity.created_at || new Date().toISOString(),
    };
    
    const inserted = await this.databaseService.insert('activities', [activityWithTimestamp]);
    if (inserted.length === 0) {
      throw new Error('No se pudo crear la actividad');
    }
    return inserted[0];
  }

  async update(id: string, activity: any): Promise<any> {
    const updated = await this.databaseService.update('activities', '_id', id, activity);
    // Después de actualizar, leer el registro actualizado para asegurar que tenemos los datos más recientes
    const activities = await this.databaseService.read('activities', { _id: id });
    return activities.length > 0 ? activities[0] : updated;
  }

  async delete(id: string): Promise<boolean> {
    try {
      await this.databaseService.delete('activities', '_id', id);
      return true;
    } catch (error) {
      return false;
    }
  }
}
