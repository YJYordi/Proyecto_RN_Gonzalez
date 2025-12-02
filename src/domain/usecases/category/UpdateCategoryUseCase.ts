import { Category } from '../../entities';
import { ICategoryRepository } from '../../repositories';

/**
 * Caso de uso: Actualizar una categoría
 */
export class UpdateCategoryUseCase {
  constructor(private categoryRepository: ICategoryRepository) {}

  async execute(id: string, category: Partial<Category>): Promise<Category> {
    // Validar que el ID no esté vacío
    if (!id || !id.trim()) {
      throw new Error('El ID de la categoría es requerido');
    }

    // Validar nombre si se está actualizando
    if (category.name !== undefined) {
      if (!category.name || !category.name.trim()) {
        throw new Error('El nombre de la categoría no puede estar vacío');
      }
      if (category.name.trim().length > 200) {
        throw new Error('El nombre de la categoría no puede exceder 200 caracteres');
      }
    }

    // Validar max_group_size si se está actualizando
    if (category.max_group_size !== undefined) {
      if (category.max_group_size < 1) {
        throw new Error('El tamaño máximo del grupo debe ser al menos 1');
      }
      if (category.max_group_size > 100) {
        throw new Error('El tamaño máximo del grupo no puede exceder 100 estudiantes');
      }
    }

    return await this.categoryRepository.update(id, category);
  }
}

