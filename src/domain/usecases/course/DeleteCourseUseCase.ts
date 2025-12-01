import { ICourseRepository } from '../../repositories';

/**
 * Caso de uso: Eliminar un curso
 */
export class DeleteCourseUseCase {
  constructor(private courseRepository: ICourseRepository) {}

  async execute(id: string): Promise<boolean> {
    return await this.courseRepository.delete(id);
  }
}

