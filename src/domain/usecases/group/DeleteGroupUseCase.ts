import {
  IGroupRepository,
  IGroupMembershipRepository,
  IActivitySubmissionRepository,
} from '../../repositories';

/**
 * Caso de uso: Eliminar un grupo
 * Elimina en cascada:
 * - Membresías del grupo (group_memberships)
 * - Entregas de actividades asociadas al grupo (activity_submissions con group_id)
 * 
 * NOTA: Las actividades y el contenido NO se eliminan porque:
 * - Las actividades están asociadas a categorías (category_id), no a grupos
 * - El contenido está asociado a cursos/categorías (course_id/category_id), no a grupos
 */
export class DeleteGroupUseCase {
  constructor(
    private groupRepository: IGroupRepository,
    private groupMembershipRepository: IGroupMembershipRepository,
    private activitySubmissionRepository: IActivitySubmissionRepository
  ) {}

  async execute(id: string): Promise<boolean> {
    try {
      // 1. Obtener todas las membresías del grupo
      const memberships = await this.groupMembershipRepository.getByGroupId(id);
      
      // 2. Eliminar cada membresía
      for (const membership of memberships) {
        await this.groupMembershipRepository.delete(membership._id);
      }

      // 3. Obtener todas las entregas de actividades del grupo
      const submissions = await this.activitySubmissionRepository.getByGroupId(id);
      
      // 4. Eliminar cada entrega de actividad
      for (const submission of submissions) {
        await this.activitySubmissionRepository.delete(submission._id);
      }

      // 5. Finalmente, eliminar el grupo
      return await this.groupRepository.delete(id);
    } catch (error) {
      console.error('Error deleting group in cascade:', error);
      throw error;
    }
  }
}

