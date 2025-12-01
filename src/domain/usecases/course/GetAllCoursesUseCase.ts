import { Course } from '../../entities';
import { ICourseRepository } from '../../repositories';

/**
 * Caso de uso: Obtener todos los cursos
 */
export class GetAllCoursesUseCase {
  constructor(private courseRepository: ICourseRepository) {}

  async execute(): Promise<Course[]> {
    return await this.courseRepository.getAll();
  }
}

