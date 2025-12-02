import { CourseMembership } from '../../entities';
import { ICourseMembershipRepository } from '../../repositories';

/**
 * Caso de uso: Obtener todas las membresías de un usuario
 */
export class GetCourseMembershipsByUserIdUseCase {
  constructor(private courseMembershipRepository: ICourseMembershipRepository) {}

  async execute(userId: string): Promise<CourseMembership[]> {
    return await this.courseMembershipRepository.getByUserId(userId);
  }
}

