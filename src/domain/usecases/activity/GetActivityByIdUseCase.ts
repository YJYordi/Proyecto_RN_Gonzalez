import { Activity } from '../../entities';
import { IActivityRepository } from '../../repositories';

/**
 * Caso de uso: Obtener una actividad por su ID
 */
export class GetActivityByIdUseCase {
  constructor(private activityRepository: IActivityRepository) {}

  async execute(id: string): Promise<Activity | null> {
    return await this.activityRepository.getById(id);
  }
}

