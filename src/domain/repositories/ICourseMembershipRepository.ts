import { CourseMembership } from '../entities';

/**
 * Interfaz del repositorio de Membresías de Curso
 * Define los contratos para las operaciones de membresías de curso
 */
export interface ICourseMembershipRepository {
  /**
   * Obtiene todas las membresías de un curso
   */
  getByCourseId(courseId: string): Promise<CourseMembership[]>;

  /**
   * Obtiene todas las membresías de un usuario
   */
  getByUserId(userId: string): Promise<CourseMembership[]>;

  /**
   * Obtiene una membresía por su ID
   */
  getById(id: string): Promise<CourseMembership | null>;

  /**
   * Crea una nueva membresía de curso
   */
  create(membership: Omit<CourseMembership, '_id' | 'created_at'>): Promise<CourseMembership>;

  /**
   * Actualiza una membresía existente
   */
  update(id: string, membership: Partial<CourseMembership>): Promise<CourseMembership>;

  /**
   * Elimina una membresía
   */
  delete(id: string): Promise<boolean>;
}

