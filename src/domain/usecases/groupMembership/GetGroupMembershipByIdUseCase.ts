import { GroupMembership } from '../../entities';
import { IGroupMembershipRepository } from '../../repositories';

/**
 * Caso de uso: Obtener una membresía de grupo por su ID
 */
export class GetGroupMembershipByIdUseCase {
  constructor(private groupMembershipRepository: IGroupMembershipRepository) {}

  async execute(id: string): Promise<GroupMembership | null> {
    return await this.groupMembershipRepository.getById(id);
  }
}

