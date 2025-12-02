import { Content } from '../../entities';
import { IContentRepository } from '../../repositories';

/**
 * Caso de uso: Obtener contenidos por categoría
 */
export class GetContentsByCategoryIdUseCase {
  constructor(private contentRepository: IContentRepository) {}

  async execute(categoryId: string): Promise<Content[]> {
    return await this.contentRepository.getByCategoryId(categoryId);
  }
}

