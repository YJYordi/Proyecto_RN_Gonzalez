/**
 * Interfaz de fuente de datos para entregas de actividades
 * Define cómo se obtienen los datos desde la API o almacenamiento local
 */
export interface IActivitySubmissionDataSource {
  getById(id: string): Promise<any | null>;
  getByActivityId(activityId: string): Promise<any[]>;
  getByUserId(userId: string): Promise<any[]>;
  getByGroupId(groupId: string): Promise<any[]>;
  getByActivityIdAndUserId(activityId: string, userId: string): Promise<any[]>;
  create(submission: any): Promise<any>;
  update(id: string, submission: any): Promise<any>;
  delete(id: string): Promise<boolean>;
}

