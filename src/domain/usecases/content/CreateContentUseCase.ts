import { Content } from '../../entities';
import { IContentRepository } from '../../repositories';

/**
 * Caso de uso: Crear un nuevo contenido
 */
export class CreateContentUseCase {
  constructor(private contentRepository: IContentRepository) {}

  async execute(
    contentData: Omit<Content, '_id' | 'created_at'>
  ): Promise<Content> {
    // Validar que el tipo sea válido
    if (!['file', 'url', 'text'].includes(contentData.type)) {
      throw new Error('Tipo de contenido inválido. Debe ser: file, url o text');
    }

    // Validar que el título no esté vacío
    if (!contentData.title || !contentData.title.trim()) {
      throw new Error('El título del contenido es requerido');
    }

    // Validar que el course_id esté presente
    if (!contentData.course_id || !contentData.course_id.trim()) {
      throw new Error('El ID del curso es requerido');
    }

    // Validar contenido según el tipo
    if (contentData.type === 'url' || contentData.type === 'file') {
      if (!contentData.content || !contentData.content.trim()) {
        throw new Error('La URL del contenido es requerida');
      }
      // Validar formato de URL
      try {
        new URL(contentData.content.trim());
      } catch {
        throw new Error('La URL proporcionada no es válida');
      }
    } else if (contentData.type === 'text') {
      if (!contentData.content || !contentData.content.trim()) {
        throw new Error('El contenido de texto es requerido');
      }
    }

    // Validar longitud del título (máximo 200 caracteres)
    if (contentData.title.trim().length > 200) {
      throw new Error('El título del contenido no puede exceder 200 caracteres');
    }

    return await this.contentRepository.create(contentData);
  }
}

