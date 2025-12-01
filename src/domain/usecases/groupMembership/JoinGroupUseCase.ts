import { GroupMembership } from '../../entities';
import { IGroupMembershipRepository, IGroupRepository, ICategoryRepository } from '../../repositories';

/**
 * Caso de uso: Unirse a un grupo
 */
export class JoinGroupUseCase {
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

    // Verificar si el usuario ya está en este grupo específico
    const existingMemberships = await this.groupMembershipRepository.getByGroupId(groupId);
    const isAlreadyMember = existingMemberships.some(
      (membership) => membership.user_id === userId
    );

    if (isAlreadyMember) {
      throw new Error('El usuario ya está en este grupo');
    }

    // Obtener todos los grupos de la misma categoría
    const groupsInCategory = await this.groupRepository.getByCategoryId(group.category_id);

    // Verificar si el usuario está en algún otro grupo de esta categoría
    for (const categoryGroup of groupsInCategory) {
      if (categoryGroup._id === groupId) continue; // Saltar el grupo actual

      const memberships = await this.groupMembershipRepository.getByGroupId(categoryGroup._id);
      const userMembership = memberships.find((m) => m.user_id === userId);

      if (userMembership) {
        // Si el usuario está en otro grupo de la misma categoría, removerlo primero
        await this.groupMembershipRepository.delete(userMembership._id);
        break;
      }
    }

    // Crear la membresía
    const membership: Omit<GroupMembership, '_id' | 'created_at'> = {
      group_id: groupId,
      user_id: userId,
    };

    return await this.groupMembershipRepository.create(membership);
  }
}

