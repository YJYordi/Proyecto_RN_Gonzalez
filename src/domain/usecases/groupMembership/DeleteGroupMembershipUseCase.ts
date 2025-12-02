import { IGroupMembershipRepository } from '../../repositories';

/**
 * Caso de uso: Eliminar una membresía de grupo
 */
export class DeleteGroupMembershipUseCase {
  constructor(private groupMembershipRepository: IGroupMembershipRepository) {}

  async execute(id: string): Promise<boolean> {
    return await this.groupMembershipRepository.delete(id);
  }
}

