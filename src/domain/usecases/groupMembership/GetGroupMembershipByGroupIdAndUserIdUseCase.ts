import { GroupMembership } from '../../entities';
import { IGroupMembershipRepository } from '../../repositories';

/**
 * Caso de uso: Obtener una membresía de grupo por group_id y user_id
 */
export class GetGroupMembershipByGroupIdAndUserIdUseCase {
  constructor(private groupMembershipRepository: IGroupMembershipRepository) {}

  async execute(groupId: string, userId: string): Promise<GroupMembership | null> {
    const memberships = await this.groupMembershipRepository.getByGroupId(groupId);
    return memberships.find((m) => m.user_id === userId) || null;
  }
}

