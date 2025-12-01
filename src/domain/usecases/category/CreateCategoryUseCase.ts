import { Category } from '../../entities';
import { ICategoryRepository } from '../../repositories';

/**
 * Caso de uso: Crear una nueva categoría
 */
export class CreateCategoryUseCase {
  constructor(private categoryRepository: ICategoryRepository) {}

  async execute(category: Omit<Category, '_id' | 'created_at'>): Promise<Category> {
    return await this.categoryRepository.create(category);
  }
}

