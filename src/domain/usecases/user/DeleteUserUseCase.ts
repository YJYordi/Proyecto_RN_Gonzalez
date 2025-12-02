import {
  IUserRepository,
  ICourseRepository,
  ICourseMembershipRepository,
  IActivitySubmissionRepository,
} from '../../repositories';
import { DeleteCourseUseCase } from '../course/DeleteCourseUseCase';

/**
 * Caso de uso: Eliminar un usuario
 * Elimina en cascada: cursos creados, membresías de cursos y entregas de actividades
 */
export class DeleteUserUseCase {
  constructor(
    private userRepository: IUserRepository,
    private courseRepository: ICourseRepository,
    private courseMembershipRepository: ICourseMembershipRepository,
    private activitySubmissionRepository: IActivitySubmissionRepository,
    private deleteCourseUseCase: DeleteCourseUseCase
  ) {}

  async execute(id: string): Promise<boolean> {
    try {
      // 1. Obtener todos los cursos creados por el usuario
      const createdCourses = await this.courseRepository.getByCreatorId(id);
      
      // 2. Eliminar cada curso (esto eliminará en cascada categorías, grupos, actividades, etc.)
      for (const course of createdCourses) {
        await this.deleteCourseUseCase.execute(course._id);
      }

      // 3. Obtener todas las membresías del usuario (cursos donde está inscrito)
      const memberships = await this.courseMembershipRepository.getByUserId(id);
      
      // 4. Eliminar cada membresía (remover al usuario de los cursos inscritos)
      for (const membership of memberships) {
        await this.courseMembershipRepository.delete(membership._id);
      }

      // 5. Obtener todas las entregas de actividades del usuario
      const submissions = await this.activitySubmissionRepository.getByUserId(id);
      
      // 6. Eliminar cada entrega de actividad
      for (const submission of submissions) {
        await this.activitySubmissionRepository.delete(submission._id);
      }

      // 7. Finalmente, eliminar el usuario
      return await this.userRepository.delete(id);
    } catch (error) {
      console.error('Error deleting user in cascade:', error);
      throw error;
    }
  }
}

