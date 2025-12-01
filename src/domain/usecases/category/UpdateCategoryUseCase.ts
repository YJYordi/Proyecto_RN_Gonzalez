import { Category } from '../../entities';
import { ICategoryRepository } from '../../repositories';

/**
 * Caso de uso: Actualizar una categoría
 */
export class UpdateCategoryUseCase {
  constructor(private categoryRepository: ICategoryRepository) {}

  async execute(id: string, category: Partial<Category>): Promise<Category> {
    return await this.categoryRepository.update(id, category);
  }
}

