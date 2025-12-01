/**
 * Interfaz de fuente de datos para usuarios
 * Define cómo se obtienen los datos desde la API o almacenamiento local
 */
export interface IUserDataSource {
  getById(id: string): Promise<any | null>;
  getByAuthId(authId: string): Promise<any | null>;
  getByEmail(email: string): Promise<any | null>;
  create(user: any): Promise<any>;
  update(id: string, user: any): Promise<any>;
  delete(id: string): Promise<boolean>;
}

