import { CourseMembership } from '../../domain/entities';

/**
 * Modelo de datos para CourseMembership
 * Puede incluir transformaciones entre el formato de la API y las entidades del dominio
 */
export class CourseMembershipModel implements CourseMembership {
  _id: string;
  course_id: string;
  user_id: string;
  role: 'estudiante' | 'profesor' | 'student' | 'teacher';
  created_at: Date;

  constructor(data: any) {
    this._id = data._id;
    this.course_id = data.course_id;
    this.user_id = data.user_id;
    this.role = data.role;
    this.created_at = new Date(data.created_at);
  }

  /**
   * Mapea datos desde JSON de la API a un modelo
   */
  static fromJSON(json: any): CourseMembershipModel {
    return new CourseMembershipModel({
      _id: json._id,
      course_id: json.course_id,
      user_id: json.user_id,
      role: json.role,
      created_at: json.created_at,
    });
  }

  /**
   * Convierte el modelo a JSON para enviar a la API
   */
  toJSON(): any {
    return {
      _id: this._id,
      course_id: this.course_id,
      user_id: this.user_id,
      role: this.role,
      created_at: this.created_at.toISOString(),
    };
  }
}

