import { IActivityRepository } from '../../repositories';

/**
 * Caso de uso: Eliminar una actividad
 */
export class DeleteActivityUseCase {
  constructor(private activityRepository: IActivityRepository) {}

  async execute(id: string): Promise<boolean> {
    return await this.activityRepository.delete(id);
  }
}

