import { Group } from '../../entities';
import { IGroupRepository } from '../../repositories';

/**
 * Caso de uso: Actualizar un grupo
 */
export class UpdateGroupUseCase {
  constructor(private groupRepository: IGroupRepository) {}

  async execute(id: string, group: Partial<Group>): Promise<Group> {
    return await this.groupRepository.update(id, group);
  }
}

