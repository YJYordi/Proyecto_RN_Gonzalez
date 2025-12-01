import { Category } from '../../entities';
import { ICategoryRepository } from '../../repositories';

/**
 * Caso de uso: Obtener una categoría por su ID
 */
export class GetCategoryByIdUseCase {
  constructor(private categoryRepository: ICategoryRepository) {}

  async execute(id: string): Promise<Category | null> {
    return await this.categoryRepository.getById(id);
  }
}

