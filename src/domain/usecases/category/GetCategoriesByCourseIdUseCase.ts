import { Category } from '../../entities';
import { ICategoryRepository } from '../../repositories';

/**
 * Caso de uso: Obtener categorías por ID del curso
 */
export class GetCategoriesByCourseIdUseCase {
  constructor(private categoryRepository: ICategoryRepository) {}

  async execute(courseId: string): Promise<Category[]> {
    return await this.categoryRepository.getByCourseId(courseId);
  }
}

