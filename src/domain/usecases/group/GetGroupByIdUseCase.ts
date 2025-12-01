import { Group } from '../../entities';
import { IGroupRepository } from '../../repositories';

/**
 * Caso de uso: Obtener un grupo por su ID
 */
export class GetGroupByIdUseCase {
  constructor(private groupRepository: IGroupRepository) {}

  async execute(id: string): Promise<Group | null> {
    return await this.groupRepository.getById(id);
  }
}

