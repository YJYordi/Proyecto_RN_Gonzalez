/**
 * Interfaz de fuente de datos para categorías
 * Define cómo se obtienen los datos desde la API o almacenamiento local
 */
export interface ICategoryDataSource {
  getByCourseId(courseId: string): Promise<any[]>;
  getById(id: string): Promise<any | null>;
  create(category: any): Promise<any>;
  update(id: string, category: any): Promise<any>;
  delete(id: string): Promise<boolean>;
}

