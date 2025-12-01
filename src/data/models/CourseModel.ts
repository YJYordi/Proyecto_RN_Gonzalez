import { Course } from '../../domain/entities';

/**
 * Modelo de datos para Course
 * Puede incluir transformaciones entre el formato de la API y las entidades del dominio
 */
export class CourseModel implements Course {
  _id: string;
  name: string;
  description: string;
  creator_id: string;
  created_at: Date;

  constructor(data: any) {
    this._id = data._id;
    this.name = data.name;
    this.description = data.description;
    this.creator_id = data.creator_id;
    this.created_at = new Date(data.created_at);
  }

  /**
   * Mapea datos desde JSON de la API a un modelo
   */
  static fromJSON(json: any): CourseModel {
    return new CourseModel({
      _id: json._id,
      name: json.name,
      description: json.description,
      creator_id: json.creator_id,
      created_at: json.created_at,
    });
  }

  /**
   * Convierte el modelo a JSON para enviar a la API
   */
  toJSON(): any {
    return {
      _id: this._id,
      name: this.name,
      description: this.description,
      creator_id: this.creator_id,
      created_at: this.created_at.toISOString(),
    };
  }
}

