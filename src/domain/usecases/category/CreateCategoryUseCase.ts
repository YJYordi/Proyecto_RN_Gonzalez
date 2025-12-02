import { Category } from '../../entities';
import { ICategoryRepository } from '../../repositories';

/**
 * Caso de uso: Crear una nueva categoría
 */
export class CreateCategoryUseCase {
  constructor(private categoryRepository: ICategoryRepository) {}

  async execute(category: Omit<Category, '_id' | 'created_at'>): Promise<Category> {
    // Validar que el nombre no esté vacío
    if (!category.name || !category.name.trim()) {
      throw new Error('El nombre de la categoría es requerido');
    }

    // Validar que el course_id esté presente
    if (!category.course_id || !category.course_id.trim()) {
      throw new Error('El ID del curso es requerido');
    }

    // Validar que max_group_size sea válido
    if (!category.max_group_size || category.max_group_size < 1) {
      throw new Error('El tamaño máximo del grupo debe ser al menos 1');
    }

    if (category.max_group_size > 100) {
      throw new Error('El tamaño máximo del grupo no puede exceder 100 estudiantes');
    }

    // Validar longitud del nombre (máximo 200 caracteres)
    if (category.name.trim().length > 200) {
      throw new Error('El nombre de la categoría no puede exceder 200 caracteres');
    }

    return await this.categoryRepository.create(category);
  }
}

