import { Course } from '../../entities';
import { ICourseRepository } from '../../repositories';

/**
 * Caso de uso: Actualizar un curso
 */
export class UpdateCourseUseCase {
  constructor(private courseRepository: ICourseRepository) {}

  async execute(id: string, course: Partial<Course>): Promise<Course> {
    // Validar que el ID no esté vacío
    if (!id || !id.trim()) {
      throw new Error('El ID del curso es requerido');
    }

    // Validar nombre si se está actualizando
    if (course.name !== undefined) {
      if (!course.name || !course.name.trim()) {
        throw new Error('El nombre del curso no puede estar vacío');
      }
      if (course.name.trim().length > 200) {
        throw new Error('El nombre del curso no puede exceder 200 caracteres');
      }
    }

    // Validar descripción si se está actualizando
    if (course.description !== undefined) {
      if (!course.description || !course.description.trim()) {
        throw new Error('La descripción del curso no puede estar vacía');
      }
    }

    return await this.courseRepository.update(id, course);
  }
}

