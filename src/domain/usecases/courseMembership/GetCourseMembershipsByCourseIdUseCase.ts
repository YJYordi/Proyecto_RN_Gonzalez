import { CourseMembership } from '../../entities';
import { ICourseMembershipRepository } from '../../repositories';

/**
 * Caso de uso: Obtener todas las membresías de un curso
 */
export class GetCourseMembershipsByCourseIdUseCase {
  constructor(private courseMembershipRepository: ICourseMembershipRepository) {}

  async execute(courseId: string): Promise<CourseMembership[]> {
    return await this.courseMembershipRepository.getByCourseId(courseId);
  }
}

