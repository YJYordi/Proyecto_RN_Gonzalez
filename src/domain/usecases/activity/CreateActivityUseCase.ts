import { Activity } from '../../entities';
import { IActivityRepository } from '../../repositories';

/**
 * Caso de uso: Crear una nueva actividad
 */
export class CreateActivityUseCase {
  constructor(private activityRepository: IActivityRepository) {}

  async execute(activity: Omit<Activity, '_id' | 'created_at'>): Promise<Activity> {
    return await this.activityRepository.create(activity);
  }
}

