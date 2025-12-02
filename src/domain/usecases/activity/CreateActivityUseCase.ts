import { Activity } from '../../entities';
import { IActivityRepository } from '../../repositories';

/**
 * Caso de uso: Crear una nueva actividad
 */
export class CreateActivityUseCase {
  constructor(private activityRepository: IActivityRepository) {}

  async execute(activity: Omit<Activity, '_id' | 'created_at'>): Promise<Activity> {
    // Validar que el nombre no esté vacío
    if (!activity.name || !activity.name.trim()) {
      throw new Error('El nombre de la actividad es requerido');
    }

    // Validar que la descripción no esté vacía
    if (!activity.description || !activity.description.trim()) {
      throw new Error('La descripción de la actividad es requerida');
    }

    // Validar que la duración sea válida
    if (!activity.duration_minutes || activity.duration_minutes < 15 || activity.duration_minutes > 480) {
      throw new Error('La duración debe estar entre 15 y 480 minutos');
    }

    // Validar que el category_id esté presente
    if (!activity.category_id || !activity.category_id.trim()) {
      throw new Error('El ID de la categoría es requerido');
    }

    // Validar longitud del nombre (máximo 200 caracteres)
    if (activity.name.trim().length > 200) {
      throw new Error('El nombre de la actividad no puede exceder 200 caracteres');
    }

    return await this.activityRepository.create(activity);
  }
}

