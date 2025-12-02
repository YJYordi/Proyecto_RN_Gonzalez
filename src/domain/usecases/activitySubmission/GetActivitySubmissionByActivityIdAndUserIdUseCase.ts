import { ActivitySubmission } from '../../entities';
import { IActivitySubmissionRepository } from '../../repositories';

/**
 * Caso de uso: Obtener la entrega de un usuario para una actividad específica
 */
export class GetActivitySubmissionByActivityIdAndUserIdUseCase {
  constructor(private activitySubmissionRepository: IActivitySubmissionRepository) {}

  async execute(activityId: string, userId: string): Promise<ActivitySubmission[]> {
    return await this.activitySubmissionRepository.getByActivityIdAndUserId(activityId, userId);
  }
}

