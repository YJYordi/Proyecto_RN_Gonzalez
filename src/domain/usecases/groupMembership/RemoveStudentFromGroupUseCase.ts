import { IGroupMembershipRepository } from '../../repositories';

/**
 * Caso de uso: Eliminar un estudiante de un grupo (por el profesor)
 */
export class RemoveStudentFromGroupUseCase {
  constructor(private groupMembershipRepository: IGroupMembershipRepository) {}

  async execute(groupId: string, userId: string): Promise<boolean> {
    return await this.groupMembershipRepository.removeStudentFromGroup(groupId, userId);
  }
}

