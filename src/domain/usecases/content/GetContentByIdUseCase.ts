import { Content } from '../../entities';
import { IContentRepository } from '../../repositories';

/**
 * Caso de uso: Obtener contenido por ID
 */
export class GetContentByIdUseCase {
  constructor(private contentRepository: IContentRepository) {}

  async execute(id: string): Promise<Content | null> {
    return await this.contentRepository.getById(id);
  }
}

