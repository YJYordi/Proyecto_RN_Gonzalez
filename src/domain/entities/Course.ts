/**
 * Entidad de Curso
 * Representa un curso en el sistema
 */
export interface Course {
  _id: string;
  name: string;
  description: string;
  creator_id: string;
  created_at: Date;
}

