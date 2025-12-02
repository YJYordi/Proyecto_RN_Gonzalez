import { GroupMembership } from '../../entities';
import { IGroupMembershipRepository } from '../../repositories';

/**
 * Caso de uso: Obtener todas las membresías de un grupo
 */
export class GetGroupMembershipsByGroupIdUseCase {
  constructor(private groupMembershipRepository: IGroupMembershipRepository) {}

  async execute(groupId: string): Promise<GroupMembership[]> {
    return await this.groupMembershipRepository.getByGroupId(groupId);
  }
}

