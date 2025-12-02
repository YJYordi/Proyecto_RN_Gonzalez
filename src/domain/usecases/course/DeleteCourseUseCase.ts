import {
  ICourseRepository,
  ICategoryRepository,
  IGroupRepository,
  IGroupMembershipRepository,
  IActivityRepository,
  IContentRepository,
  ICourseMembershipRepository,
  IActivitySubmissionRepository,
} from '../../repositories';

/**
 * Caso de uso: Eliminar un curso
 * Elimina en cascada: categorías, grupos (con sus membresías), actividades, entregas de actividades, contenido y membresías relacionadas
 */
export class DeleteCourseUseCase {
  constructor(
    private courseRepository: ICourseRepository,
    private categoryRepository: ICategoryRepository,
    private groupRepository: IGroupRepository,
    private groupMembershipRepository: IGroupMembershipRepository,
    private activityRepository: IActivityRepository,
    private contentRepository: IContentRepository,
    private courseMembershipRepository: ICourseMembershipRepository,
    private activitySubmissionRepository: IActivitySubmissionRepository
  ) {}

  async execute(id: string): Promise<boolean> {
    try {
      // 1. Obtener todas las categorías del curso
      const categories = await this.categoryRepository.getByCourseId(id);

      // 2. Para cada categoría, eliminar grupos (con sus membresías) y actividades
      for (const category of categories) {
        // Obtener grupos de la categoría
        const groups = await this.groupRepository.getByCategoryId(category._id);
        // Eliminar cada grupo y sus membresías
        for (const group of groups) {
          // Eliminar entregas de actividades asociadas a este grupo
          const groupSubmissions = await this.activitySubmissionRepository.getByGroupId(group._id);
          for (const submission of groupSubmissions) {
            await this.activitySubmissionRepository.delete(submission._id);
          }
          // Obtener todas las membresías del grupo
          const memberships = await this.groupMembershipRepository.getByGroupId(group._id);
          // Eliminar cada membresía
          for (const membership of memberships) {
            await this.groupMembershipRepository.delete(membership._id);
          }
          // Eliminar el grupo
          await this.groupRepository.delete(group._id);
        }

        // Obtener actividades de la categoría
        const activities = await this.activityRepository.getByCategoryId(category._id);
        // Eliminar cada actividad y sus entregas
        for (const activity of activities) {
          // Obtener todas las entregas de la actividad
          const submissions = await this.activitySubmissionRepository.getByActivityId(activity._id);
          // Eliminar cada entrega
          for (const submission of submissions) {
            await this.activitySubmissionRepository.delete(submission._id);
          }
          // Eliminar la actividad
          await this.activityRepository.delete(activity._id);
        }

        // Eliminar contenido de la categoría
        const categoryContents = await this.contentRepository.getByCategoryId(category._id);
        for (const content of categoryContents) {
          await this.contentRepository.delete(content._id);
        }

        // Eliminar la categoría
        await this.categoryRepository.delete(category._id);
      }

      // 3. Eliminar contenido del curso
      const contents = await this.contentRepository.getByCourseId(id);
      for (const content of contents) {
        await this.contentRepository.delete(content._id);
      }

      // 4. Eliminar membresías del curso
      const memberships = await this.courseMembershipRepository.getByCourseId(id);
      for (const membership of memberships) {
        await this.courseMembershipRepository.delete(membership._id);
      }

      // 5. Finalmente, eliminar el curso
      return await this.courseRepository.delete(id);
    } catch (error) {
      console.error('Error deleting course in cascade:', error);
      throw error;
    }
  }
}

