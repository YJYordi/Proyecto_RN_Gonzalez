import { ActivitySubmission } from '../../entities';
import { IActivitySubmissionRepository } from '../../repositories';

/**
 * Caso de uso: Obtener todas las entregas de una actividad
 */
export class GetActivitySubmissionsByActivityIdUseCase {
  constructor(private activitySubmissionRepository: IActivitySubmissionRepository) {}

  async execute(activityId: string): Promise<ActivitySubmission[]> {
    return await this.activitySubmissionRepository.getByActivityId(activityId);
  }
}

