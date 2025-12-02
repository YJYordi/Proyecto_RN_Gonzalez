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
    // Validar que el nombre no esté vacío
    if (!courseData.name || !courseData.name.trim()) {
      throw new Error('El nombre del curso es requerido');
    }

    // Validar que la descripción no esté vacía
    if (!courseData.description || !courseData.description.trim()) {
      throw new Error('La descripción del curso es requerida');
    }

    // Validar que el creator_id esté presente
    if (!courseData.creator_id || !courseData.creator_id.trim()) {
      throw new Error('El ID del creador es requerido');
    }

    // Validar longitud del nombre (máximo 200 caracteres)
    if (courseData.name.trim().length > 200) {
      throw new Error('El nombre del curso no puede exceder 200 caracteres');
    }

    return await this.courseRepository.create(courseData);
  }
}

