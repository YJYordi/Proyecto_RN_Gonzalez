import { ActivitySubmission } from '../../entities';
import { IActivitySubmissionRepository } from '../../repositories';

/**
 * Caso de uso: Obtener todas las entregas de un usuario
 */
export class GetActivitySubmissionsByUserIdUseCase {
  constructor(private activitySubmissionRepository: IActivitySubmissionRepository) {}

  async execute(userId: string): Promise<ActivitySubmission[]> {
    return await this.activitySubmissionRepository.getByUserId(userId);
  }
}

