import { ICategoryRepository } from '../../repositories';

/**
 * Caso de uso: Eliminar una categoría
 */
export class DeleteCategoryUseCase {
  constructor(private categoryRepository: ICategoryRepository) {}

  async execute(id: string): Promise<boolean> {
    return await this.categoryRepository.delete(id);
  }
}

