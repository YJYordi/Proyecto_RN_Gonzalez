import { Course } from '../entities';

/**
 * Interfaz del repositorio de Cursos
 * Define los contratos para las operaciones de cursos
 */
export interface ICourseRepository {
  /**
   * Obtiene todos los cursos
   */
  getAll(): Promise<Course[]>;

  /**
   * Obtiene un curso por su ID
   */
  getById(id: string): Promise<Course | null>;

  /**
   * Obtiene cursos por el ID del creador
   */
  getByCreatorId(creatorId: string): Promise<Course[]>;

  /**
   * Crea un nuevo curso
   */
  create(course: Omit<Course, '_id' | 'created_at'>): Promise<Course>;

  /**
   * Actualiza un curso existente
   */
  update(id: string, course: Partial<Course>): Promise<Course>;

  /**
   * Elimina un curso
   */
  delete(id: string): Promise<boolean>;
}

