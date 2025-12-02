import { Content } from '../../entities';
import { IContentRepository } from '../../repositories';

/**
 * Caso de uso: Actualizar contenido
 */
export class UpdateContentUseCase {
  constructor(private contentRepository: IContentRepository) {}

  async execute(id: string, contentData: Partial<Content>): Promise<Content> {
    // Validar que el ID no esté vacío
    if (!id || !id.trim()) {
      throw new Error('El ID del contenido es requerido');
    }

    // Validar tipo si se está actualizando
    if (contentData.type !== undefined) {
      if (!['file', 'url', 'text'].includes(contentData.type)) {
        throw new Error('Tipo de contenido inválido. Debe ser: file, url o text');
      }
    }

    // Validar título si se está actualizando
    if (contentData.title !== undefined) {
      if (!contentData.title || !contentData.title.trim()) {
        throw new Error('El título del contenido no puede estar vacío');
      }
      if (contentData.title.trim().length > 200) {
        throw new Error('El título del contenido no puede exceder 200 caracteres');
      }
    }

    // Validar contenido según el tipo si se está actualizando
    if (contentData.content !== undefined) {
      const contentType = contentData.type;
      if (contentType === 'url' || contentType === 'file') {
        if (!contentData.content || !contentData.content.trim()) {
          throw new Error('La URL del contenido no puede estar vacía');
        }
        // Validar formato de URL
        try {
          new URL(contentData.content.trim());
        } catch {
          throw new Error('La URL proporcionada no es válida');
        }
      } else if (contentType === 'text') {
        if (!contentData.content || !contentData.content.trim()) {
          throw new Error('El contenido de texto no puede estar vacío');
        }
      }
    }

    return await this.contentRepository.update(id, contentData);
  }
}

