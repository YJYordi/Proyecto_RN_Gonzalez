import { CourseMembership } from '../../entities';
import { ICourseMembershipRepository } from '../../repositories';

/**
 * Caso de uso: Obtener todos los estudiantes de un curso
 * Filtra las membresías para devolver solo las de estudiantes
 */
export class GetStudentsByCourseIdUseCase {
  constructor(private courseMembershipRepository: ICourseMembershipRepository) {}

  async execute(courseId: string): Promise<CourseMembership[]> {
    const memberships = await this.courseMembershipRepository.getByCourseId(courseId);
    return memberships.filter(
      (m) => m.role === 'estudiante' || m.role === 'student'
    );
  }
}

