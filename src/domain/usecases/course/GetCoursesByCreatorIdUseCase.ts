import { Course } from '../../entities';
import { ICourseRepository } from '../../repositories';

/**
 * Caso de uso: Obtener cursos por ID del creador
 */
export class GetCoursesByCreatorIdUseCase {
  constructor(private courseRepository: ICourseRepository) {}

  async execute(creatorId: string): Promise<Course[]> {
    return await this.courseRepository.getByCreatorId(creatorId);
  }
}

