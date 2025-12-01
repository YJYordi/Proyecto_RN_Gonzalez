/**
 * Entidad de Membresía de Curso
 * Representa la relación entre un usuario y un curso
 */
export interface CourseMembership {
  _id: string;
  course_id: string;
  user_id: string;
  role: 'estudiante' | 'profesor' | 'student' | 'teacher';
  created_at: Date;
}

