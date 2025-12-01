import { GroupMembership } from '../../entities';
import { IGroupMembershipRepository, IGroupRepository, ICategoryRepository } from '../../repositories';

/**
 * Caso de uso: Agregar un estudiante a un grupo (por el profesor)
 */
export class AddStudentToGroupUseCase {
  constructor(
    private groupMembershipRepository: IGroupMembershipRepository,
    private groupRepository: IGroupRepository,
    private categoryRepository: ICategoryRepository
  ) {}

  async execute(groupId: string, userId: string): Promise<GroupMembership> {
    // Obtener el grupo para saber su categoría
    const group = await this.groupRepository.getById(groupId);
    if (!group) {
      throw new Error('Grupo no encontrado');
    }

    // Obtener la categoría para validar el límite máximo
    const category = await this.categoryRepository.getById(group.category_id);
    if (!category) {
      throw new Error('Categoría no encontrada');
    }

    // Verificar el límite máximo de estudiantes en el grupo
    const currentMembers = await this.groupMembershipRepository.getByGroupId(groupId);
    if (currentMembers.length >= category.max_group_size) {
      throw new Error(`El grupo ha alcanzado el límite máximo de ${category.max_group_size} estudiantes`);
    }

    // Obtener todos los grupos de la misma categoría
    const groupsInCategory = await this.groupRepository.getByCategoryId(group.category_id);

    // Verificar si el estudiante está en algún grupo de esta categoría
    for (const categoryGroup of groupsInCategory) {
      const memberships = await this.groupMembershipRepository.getByGroupId(categoryGroup._id);
      const userMembership = memberships.find((m) => m.user_id === userId);

      if (userMembership) {
        // Si el estudiante ya está en este grupo, no hacer nada
        if (categoryGroup._id === groupId) {
          throw new Error('El estudiante ya está en este grupo');
        }

        // Si el estudiante está en otro grupo de la misma categoría, removerlo primero
        await this.groupMembershipRepository.delete(userMembership._id);
        break;
      }
    }

    // Agregar el estudiante al nuevo grupo
    return await this.groupMembershipRepository.addStudentToGroup(groupId, userId);
  }
}

