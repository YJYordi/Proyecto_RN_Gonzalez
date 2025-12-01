/**
 * Entidad de Categoría
 * Representa una categoría dentro de un curso
 */
export interface Category {
  _id: string;
  name: string;
  course_id: string;
  grouping_method: boolean; // true = random, false = autoinscripción
  max_group_size: number; // número máximo de estudiantes por grupo
  created_at: Date;
}

