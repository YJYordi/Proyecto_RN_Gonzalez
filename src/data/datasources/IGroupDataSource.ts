/**
 * Interfaz de fuente de datos para grupos
 * Define cómo se obtienen los datos desde la API o almacenamiento local
 */
export interface IGroupDataSource {
  getByCategoryId(categoryId: string): Promise<any[]>;
  getById(id: string): Promise<any | null>;
  create(group: any): Promise<any>;
  update(id: string, group: any): Promise<any>;
  delete(id: string): Promise<boolean>;
}

