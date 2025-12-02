import { Content } from '../../domain/entities';

/**
 * Modelo de datos para Content
 */
export class ContentModel implements Content {
  _id: string;
  course_id: string;
  category_id?: string;
  title: string;
  description?: string;
  type: 'file' | 'url' | 'text';
  content: string;
  created_by: string;
  created_at: Date;
  updated_at?: Date;
  order?: number;
  is_visible: boolean;

  constructor(data: any) {
    this._id = data._id;
    this.course_id = data.course_id;
    this.category_id = data.category_id;
    this.title = data.title;
    this.description = data.description;
    this.type = data.type;
    this.content = data.content;
    this.created_by = data.created_by;
    this.created_at = new Date(data.created_at);
    this.updated_at = data.updated_at ? new Date(data.updated_at) : undefined;
    this.order = data.order;
    this.is_visible = data.is_visible !== undefined ? data.is_visible : true;
  }

  /**
   * Mapea datos desde JSON de la API a un modelo
   */
  static fromJSON(json: any): ContentModel {
    return new ContentModel({
      _id: json._id,
      course_id: json.course_id,
      category_id: json.category_id,
      title: json.title,
      description: json.description,
      type: json.type,
      content: json.content,
      created_by: json.created_by,
      created_at: json.created_at,
      updated_at: json.updated_at,
      order: json.order,
      is_visible: json.is_visible !== undefined ? json.is_visible : true,
    });
  }

  /**
   * Convierte el modelo a JSON para enviar a la API
   */
  toJSON(): any {
    return {
      _id: this._id,
      course_id: this.course_id,
      category_id: this.category_id,
      title: this.title,
      description: this.description,
      type: this.type,
      content: this.content,
      created_by: this.created_by,
      created_at: this.created_at.toISOString(),
      updated_at: this.updated_at ? this.updated_at.toISOString() : undefined,
      order: this.order,
      is_visible: this.is_visible,
    };
  }
}

