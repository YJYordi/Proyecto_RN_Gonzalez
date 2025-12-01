import { CourseMembership } from '../../entities';
import { ICourseMembershipRepository } from '../../repositories';

/**
 * Caso de uso: Inscribirse a un curso
 */
export class EnrollInCourseUseCase {
  constructor(private courseMembershipRepository: ICourseMembershipRepository) {}

  async execute(courseId: string, userId: string): Promise<CourseMembership> {
    // Verificar si el usuario ya está inscrito en el curso
    const existingMemberships = await this.courseMembershipRepository.getByCourseId(courseId);
    const isAlreadyEnrolled = existingMemberships.some(
      (membership) => membership.user_id === userId
    );

    if (isAlreadyEnrolled) {
      throw new Error('El usuario ya está inscrito en este curso');
    }

    // Crear la membresía con rol de estudiante
    const membership: Omit<CourseMembership, '_id' | 'created_at'> = {
      course_id: courseId,
      user_id: userId,
      role: 'estudiante',
    };

    return await this.courseMembershipRepository.create(membership);
  }
}

