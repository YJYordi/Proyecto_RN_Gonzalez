import { Activity } from '../entities';

/**
 * Interfaz del repositorio de Actividades
 * Define los contratos para las operaciones de actividades
 */
export interface IActivityRepository {
  /**
   * Obtiene todas las actividades de una categoría
   */
  getByCategoryId(categoryId: string): Promise<Activity[]>;

  /**
   * Obtiene una actividad por su ID
   */
  getById(id: string): Promise<Activity | null>;

  /**
   * Crea una nueva actividad
   */
  create(activity: Omit<Activity, '_id' | 'created_at'>): Promise<Activity>;

  /**
   * Actualiza una actividad existente
   */
  update(id: string, activity: Partial<Activity>): Promise<Activity>;

  /**
   * Elimina una actividad
   */
  delete(id: string): Promise<boolean>;
}

