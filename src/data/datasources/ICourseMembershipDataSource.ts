/**
 * Interfaz de fuente de datos para membresías de curso
 * Define cómo se obtienen los datos desde la API o almacenamiento local
 */
export interface ICourseMembershipDataSource {
  getByCourseId(courseId: string): Promise<any[]>;
  getByUserId(userId: string): Promise<any[]>;
  getById(id: string): Promise<any | null>;
  create(membership: any): Promise<any>;
  update(id: string, membership: any): Promise<any>;
  delete(id: string): Promise<boolean>;
}

