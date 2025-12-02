import { ActivitySubmission } from '../../domain/entities';

/**
 * Modelo de datos para ActivitySubmission
 * Puede incluir transformaciones entre el formato de la API y las entidades del dominio
 */
export class ActivitySubmissionModel implements ActivitySubmission {
  _id: string;
  activity_id: string;
  user_id: string;
  group_id?: string;
  type: 'file' | 'url' | 'text';
  content: string;
  submitted_at: Date;
  grade?: number;
  feedback?: string;

  constructor(data: any) {
    this._id = data._id;
    this.activity_id = data.activity_id;
    this.user_id = data.user_id;
    this.group_id = data.group_id;
    this.type = data.type;
    this.content = data.content;
    this.submitted_at = new Date(data.submitted_at);
    this.grade = data.grade;
    this.feedback = data.feedback;
  }

  /**
   * Mapea datos desde JSON de la API a un modelo
   */
  static fromJSON(json: any): ActivitySubmissionModel {
    return new ActivitySubmissionModel({
      _id: json._id,
      activity_id: json.activity_id,
      user_id: json.user_id,
      group_id: json.group_id,
      type: json.type,
      content: json.content,
      submitted_at: json.submitted_at,
      grade: json.grade,
      feedback: json.feedback,
    });
  }

  /**
   * Convierte el modelo a JSON para enviar a la API
   */
  toJSON(): any {
    return {
      _id: this._id,
      activity_id: this.activity_id,
      user_id: this.user_id,
      group_id: this.group_id,
      type: this.type,
      content: this.content,
      submitted_at: this.submitted_at.toISOString(),
      grade: this.grade,
      feedback: this.feedback,
    };
  }
}

