import { Activity } from '../../domain/entities';

/**
 * Modelo de datos para Activity
 * Puede incluir transformaciones entre el formato de la API y las entidades del dominio
 */
export class ActivityModel implements Activity {
  _id: string;
  name: string;
  description: string;
  category_id: string;
  duration_minutes: number;
  visibility: boolean;
  due_date?: Date;
  created_at: Date;

  constructor(data: any) {
    this._id = data._id;
    this.name = data.name;
    this.description = data.description;
    this.category_id = data.category_id;
    this.duration_minutes = data.duration_minutes;
    this.visibility = data.visibility ?? true;
    this.due_date = data.due_date ? new Date(data.due_date) : undefined;
    this.created_at = new Date(data.created_at);
  }

  /**
   * Mapea datos desde JSON de la API a un modelo
   */
  static fromJSON(json: any): ActivityModel {
    return new ActivityModel({
      _id: json._id,
      name: json.name,
      description: json.description,
      category_id: json.category_id,
      duration_minutes: json.duration_minutes,
      visibility: json.visibility,
      due_date: json.due_date ? (typeof json.due_date === 'string' ? new Date(json.due_date) : json.due_date) : undefined,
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
      category_id: this.category_id,
      duration_minutes: this.duration_minutes,
      visibility: this.visibility,
      due_date: this.due_date ? this.due_date.toISOString() : undefined,
      created_at: this.created_at.toISOString(),
    };
  }
}

