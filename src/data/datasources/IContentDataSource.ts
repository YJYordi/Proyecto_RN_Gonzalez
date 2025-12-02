/**
 * Interfaz de fuente de datos para Contenido
 */
export interface IContentDataSource {
  /**
   * Establece el token de autenticación
   */
  setAuthToken(token: string): void;

  /**
   * Obtiene todos los contenidos de un curso
   */
  getByCourseId(courseId: string): Promise<any[]>;

  /**
   * Obtiene contenidos por categoría
   */
  getByCategoryId(categoryId: string): Promise<any[]>;

  /**
   * Obtiene un contenido por su ID
   */
  getById(id: string): Promise<any | null>;

  /**
   * Crea un nuevo contenido
   */
  create(content: any): Promise<any>;

  /**
   * Actualiza un contenido existente
   */
  update(id: string, content: any): Promise<any>;

  /**
   * Elimina un contenido
   */
  delete(id: string): Promise<boolean>;
}

