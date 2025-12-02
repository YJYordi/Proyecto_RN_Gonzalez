import { ICourseMembershipRepository } from '../../repositories';

/**
 * Caso de uso: Eliminar una membresía de curso
 */
export class DeleteCourseMembershipUseCase {
  constructor(private courseMembershipRepository: ICourseMembershipRepository) {}

  async execute(id: string): Promise<boolean> {
    return await this.courseMembershipRepository.delete(id);
  }
}

