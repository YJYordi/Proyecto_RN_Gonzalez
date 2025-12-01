import { CourseMembership } from '../../entities';
import { ICourseMembershipRepository } from '../../repositories';
import { ICourseRepository } from '../../repositories';

/**
 * Caso de uso: Unirse a un curso por código de invitación
 * El código es el _id del curso
 */
export class JoinCourseByCodeUseCase {
  constructor(
    private courseMembershipRepository: ICourseMembershipRepository,
    private courseRepository: ICourseRepository
  ) {}

  async execute(code: string, userId: string): Promise<CourseMembership> {
    // Validar que el código no esté vacío
    if (!code || !code.trim()) {
      throw new Error('El código de invitación no puede estar vacío');
    }

    const courseId = code.trim();

    // Verificar que el curso exista
    const course = await this.courseRepository.getById(courseId);
    if (!course) {
      throw new Error('Código de invitación inválido. El curso no existe.');
    }

    // Verificar si el usuario ya está inscrito en el curso
    const existingMemberships = await this.courseMembershipRepository.getByCourseId(courseId);
    const isAlreadyEnrolled = existingMemberships.some(
      (membership) => membership.user_id === userId
    );

    if (isAlreadyEnrolled) {
      throw new Error('Ya estás inscrito en este curso');
    }

    // Verificar que el usuario no sea el creador del curso
    if (course.creator_id === userId) {
      throw new Error('No puedes inscribirte a tu propio curso');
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

