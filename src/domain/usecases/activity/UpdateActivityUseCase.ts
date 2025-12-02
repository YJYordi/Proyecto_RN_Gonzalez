import { Activity } from '../../entities';
import { IActivityRepository } from '../../repositories';

/**
 * Caso de uso: Actualizar una actividad
 */
export class UpdateActivityUseCase {
  constructor(private activityRepository: IActivityRepository) {}

  async execute(id: string, activity: Partial<Activity>): Promise<Activity> {
    // Validar que el ID no esté vacío
    if (!id || !id.trim()) {
      throw new Error('El ID de la actividad es requerido');
    }

    // Validar nombre si se está actualizando
    if (activity.name !== undefined) {
      if (!activity.name || !activity.name.trim()) {
        throw new Error('El nombre de la actividad no puede estar vacío');
      }
      if (activity.name.trim().length > 200) {
        throw new Error('El nombre de la actividad no puede exceder 200 caracteres');
      }
    }

    // Validar descripción si se está actualizando
    if (activity.description !== undefined) {
      if (!activity.description || !activity.description.trim()) {
        throw new Error('La descripción de la actividad no puede estar vacía');
      }
    }

    // Validar duración si se está actualizando
    if (activity.duration_minutes !== undefined) {
      if (activity.duration_minutes < 15 || activity.duration_minutes > 480) {
        throw new Error('La duración debe estar entre 15 y 480 minutos');
      }
    }

    return await this.activityRepository.update(id, activity);
  }
}

