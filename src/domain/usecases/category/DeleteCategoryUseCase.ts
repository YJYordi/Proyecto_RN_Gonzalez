import {
  ICategoryRepository,
  IGroupRepository,
  IGroupMembershipRepository,
  IActivityRepository,
  IContentRepository,
  IActivitySubmissionRepository,
} from '../../repositories';

/**
 * Caso de uso: Eliminar una categoría
 * Elimina en cascada: grupos (con sus membresías), actividades, entregas de actividades y contenido relacionado
 */
export class DeleteCategoryUseCase {
  constructor(
    private categoryRepository: ICategoryRepository,
    private groupRepository: IGroupRepository,
    private groupMembershipRepository: IGroupMembershipRepository,
    private activityRepository: IActivityRepository,
    private contentRepository: IContentRepository,
    private activitySubmissionRepository: IActivitySubmissionRepository
  ) {}

  async execute(id: string): Promise<boolean> {
    try {
      // 1. Obtener todos los grupos de la categoría
      const groups = await this.groupRepository.getByCategoryId(id);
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

      // 2. Obtener todas las actividades de la categoría
      const activities = await this.activityRepository.getByCategoryId(id);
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

      // 3. Eliminar contenido de la categoría
      const contents = await this.contentRepository.getByCategoryId(id);
      for (const content of contents) {
        await this.contentRepository.delete(content._id);
      }

      // 4. Finalmente, eliminar la categoría
      return await this.categoryRepository.delete(id);
    } catch (error) {
      console.error('Error deleting category in cascade:', error);
      throw error;
    }
  }
}

