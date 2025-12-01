import { Course } from '../../domain/entities';

/**
 * Interfaz de fuente de datos para cursos
 * Define cómo se obtienen los datos desde la API o almacenamiento local
 */
export interface ICourseDataSource {
  getAll(): Promise<any[]>;
  getById(id: string): Promise<any | null>;
  getByCreatorId(creatorId: string): Promise<any[]>;
  create(course: any): Promise<any>;
  update(id: string, course: any): Promise<any>;
  delete(id: string): Promise<boolean>;
}

