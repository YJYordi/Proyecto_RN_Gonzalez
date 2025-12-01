import { IGroupRepository } from '../../repositories';

/**
 * Caso de uso: Eliminar un grupo
 */
export class DeleteGroupUseCase {
  constructor(private groupRepository: IGroupRepository) {}

  async execute(id: string): Promise<boolean> {
    return await this.groupRepository.delete(id);
  }
}

