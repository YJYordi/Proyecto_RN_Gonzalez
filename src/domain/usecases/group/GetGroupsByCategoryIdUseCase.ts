import { Group } from '../../entities';
import { IGroupRepository } from '../../repositories';

/**
 * Caso de uso: Obtener grupos por ID de la categoría
 */
export class GetGroupsByCategoryIdUseCase {
  constructor(private groupRepository: IGroupRepository) {}

  async execute(categoryId: string): Promise<Group[]> {
    return await this.groupRepository.getByCategoryId(categoryId);
  }
}

