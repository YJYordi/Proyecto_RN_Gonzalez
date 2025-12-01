import { Category } from '../../domain/entities';

/**
 * Modelo de datos para Category
 * Puede incluir transformaciones entre el formato de la API y las entidades del dominio
 */
export class CategoryModel implements Category {
  _id: string;
  name: string;
  course_id: string;
  grouping_method: boolean;
  max_group_size: number;
  created_at: Date;

  constructor(data: any) {
    this._id = data._id;
    this.name = data.name;
    this.course_id = data.course_id;
    this.grouping_method = data.grouping_method ?? true;
    this.max_group_size = data.max_group_size ?? 3;
    this.created_at = new Date(data.created_at);
  }

  /**
   * Mapea datos desde JSON de la API a un modelo
   */
  static fromJSON(json: any): CategoryModel {
    return new CategoryModel({
      _id: json._id,
      name: json.name,
      course_id: json.course_id,
      grouping_method: json.grouping_method,
      max_group_size: json.max_group_size,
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
      course_id: this.course_id,
      grouping_method: this.grouping_method,
      max_group_size: this.max_group_size,
      created_at: this.created_at.toISOString(),
    };
  }
}

