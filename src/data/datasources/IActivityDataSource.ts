/**
 * Interfaz de fuente de datos para actividades
 * Define cómo se obtienen los datos desde la API o almacenamiento local
 */
export interface IActivityDataSource {
  getByCategoryId(categoryId: string): Promise<any[]>;
  getById(id: string): Promise<any | null>;
  create(activity: any): Promise<any>;
  update(id: string, activity: any): Promise<any>;
  delete(id: string): Promise<boolean>;
}

