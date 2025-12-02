import { ActivitySubmission } from '../../entities';
import { IActivitySubmissionRepository } from '../../repositories';

/**
 * Caso de uso: Obtener una entrega de actividad por ID
 */
export class GetActivitySubmissionByIdUseCase {
  constructor(private activitySubmissionRepository: IActivitySubmissionRepository) {}

  async execute(id: string): Promise<ActivitySubmission | null> {
    return await this.activitySubmissionRepository.getById(id);
  }
}

