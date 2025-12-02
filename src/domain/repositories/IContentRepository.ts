import { Content } from '../entities';

/**
 * Interfaz del repositorio de Contenido
 * Define los contratos para las operaciones de contenido
 */
export interface IContentRepository {
  /**
   * Obtiene todos los contenidos de un curso
   */
  getByCourseId(courseId: string): Promise<Content[]>;

  /**
   * Obtiene contenidos por categoría
   */
  getByCategoryId(categoryId: string): Promise<Content[]>;

  /**
   * Obtiene un contenido por su ID
   */
  getById(id: string): Promise<Content | null>;

  /**
   * Crea un nuevo contenido
   */
  create(content: Omit<Content, '_id' | 'created_at'>): Promise<Content>;

  /**
   * Actualiza un contenido existente
   */
  update(id: string, content: Partial<Content>): Promise<Content>;

  /**
   * Elimina un contenido
   */
  delete(id: string): Promise<boolean>;
}

