import { Activity } from '../../entities';
import { IActivityRepository } from '../../repositories';

/**
 * Caso de uso: Obtener actividades por ID de la categoría
 */
export class GetActivitiesByCategoryIdUseCase {
  constructor(private activityRepository: IActivityRepository) {}

  async execute(categoryId: string): Promise<Activity[]> {
    return await this.activityRepository.getByCategoryId(categoryId);
  }
}

