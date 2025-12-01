import { Activity } from '../../entities';
import { IActivityRepository } from '../../repositories';

/**
 * Caso de uso: Actualizar una actividad
 */
export class UpdateActivityUseCase {
  constructor(private activityRepository: IActivityRepository) {}

  async execute(id: string, activity: Partial<Activity>): Promise<Activity> {
    return await this.activityRepository.update(id, activity);
  }
}

