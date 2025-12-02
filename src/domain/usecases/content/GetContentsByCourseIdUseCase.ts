import { Content } from '../../entities';
import { IContentRepository } from '../../repositories';

/**
 * Caso de uso: Obtener contenidos por curso
 */
export class GetContentsByCourseIdUseCase {
  constructor(private contentRepository: IContentRepository) {}

  async execute(courseId: string): Promise<Content[]> {
    return await this.contentRepository.getByCourseId(courseId);
  }
}

