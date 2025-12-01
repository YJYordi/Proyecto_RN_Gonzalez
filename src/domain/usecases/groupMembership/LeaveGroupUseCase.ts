import { IGroupMembershipRepository } from '../../repositories';

/**
 * Caso de uso: Salir de un grupo
 */
export class LeaveGroupUseCase {
  constructor(private groupMembershipRepository: IGroupMembershipRepository) {}

  async execute(groupId: string, userId: string): Promise<boolean> {
    // Obtener todas las membresías del grupo
    const memberships = await this.groupMembershipRepository.getByGroupId(groupId);
    
    // Buscar la membresía del usuario
    const userMembership = memberships.find(
      (membership) => membership.user_id === userId
    );

    if (!userMembership) {
      throw new Error('No estás en este grupo');
    }

    // Eliminar la membresía
    return await this.groupMembershipRepository.delete(userMembership._id);
  }
}

