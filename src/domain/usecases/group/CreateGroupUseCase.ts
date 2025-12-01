import { Group } from '../../entities';
import { IGroupRepository } from '../../repositories';

/**
 * Caso de uso: Crear un nuevo grupo
 */
export class CreateGroupUseCase {
  constructor(private groupRepository: IGroupRepository) {}

  async execute(group: Omit<Group, '_id' | 'created_at'>): Promise<Group> {
    return await this.groupRepository.create(group);
  }
}

