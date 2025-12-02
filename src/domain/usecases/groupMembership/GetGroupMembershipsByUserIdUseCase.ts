import { GroupMembership } from '../../entities';
import { IGroupMembershipRepository } from '../../repositories';

/**
 * Caso de uso: Obtener todas las membresías de un usuario
 */
export class GetGroupMembershipsByUserIdUseCase {
  constructor(private groupMembershipRepository: IGroupMembershipRepository) {}

  async execute(userId: string): Promise<GroupMembership[]> {
    return await this.groupMembershipRepository.getByUserId(userId);
  }
}

