import { Course } from '../../entities';
import { ICourseRepository } from '../../repositories';

/**
 * Caso de uso: Crear un nuevo curso
 */
export class CreateCourseUseCase {
  constructor(private courseRepository: ICourseRepository) {}

  async execute(
    courseData: Omit<Course, '_id' | 'created_at'>
  ): Promise<Course> {
    return await this.courseRepository.create(courseData);
  }
}

