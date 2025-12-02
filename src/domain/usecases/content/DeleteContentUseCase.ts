import { IContentRepository } from '../../repositories';

/**
 * Caso de uso: Eliminar contenido
 * 
 * Elimina únicamente el contenido especificado.
 * No hay datos relacionados que eliminar en cascada, ya que:
 * - El contenido pertenece a un curso (course_id) que permanece
 * - El contenido puede pertenecer a una categoría (category_id opcional) que permanece
 * - No hay otras tablas que referencien directamente al contenido
 */
export class DeleteContentUseCase {
  constructor(private contentRepository: IContentRepository) {}

  async execute(id: string): Promise<boolean> {
    return await this.contentRepository.delete(id);
  }
}

