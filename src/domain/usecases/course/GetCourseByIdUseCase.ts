import { Course } from '../../entities';
import { ICourseRepository } from '../../repositories';

/**
 * Caso de uso: Obtener un curso por su ID
 */
export class GetCourseByIdUseCase {
  constructor(private courseRepository: ICourseRepository) {}

  async execute(id: string): Promise<Course | null> {
    return await this.courseRepository.getById(id);
  }
}

