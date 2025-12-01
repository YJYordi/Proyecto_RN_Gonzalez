import { Category } from '../entities';

/**
 * Interfaz del repositorio de Categorías
 * Define los contratos para las operaciones de categorías
 */
export interface ICategoryRepository {
  /**
   * Obtiene todas las categorías de un curso
   */
  getByCourseId(courseId: string): Promise<Category[]>;

  /**
   * Obtiene una categoría por su ID
   */
  getById(id: string): Promise<Category | null>;

  /**
   * Crea una nueva categoría
   */
  create(category: Omit<Category, '_id' | 'created_at'>): Promise<Category>;

  /**
   * Actualiza una categoría existente
   */
  update(id: string, category: Partial<Category>): Promise<Category>;

  /**
   * Elimina una categoría
   */
  delete(id: string): Promise<boolean>;
}

