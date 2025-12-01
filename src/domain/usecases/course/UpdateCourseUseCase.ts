import { Course } from '../../entities';
import { ICourseRepository } from '../../repositories';

/**
 * Caso de uso: Actualizar un curso
 */
export class UpdateCourseUseCase {
  constructor(private courseRepository: ICourseRepository) {}

  async execute(id: string, course: Partial<Course>): Promise<Course> {
    return await this.courseRepository.update(id, course);
  }
}

