import { CourseMembership } from '../../entities';
import { ICourseMembershipRepository } from '../../repositories';

/**
 * Caso de uso: Obtener una membresía de curso por su ID
 */
export class GetCourseMembershipByIdUseCase {
  constructor(private courseMembershipRepository: ICourseMembershipRepository) {}

  async execute(id: string): Promise<CourseMembership | null> {
    return await this.courseMembershipRepository.getById(id);
  }
}

