import { IActivitySubmissionDataSource } from './IActivitySubmissionDataSource';
import { DatabaseService } from '../../infrastructure/api/databaseService';

/**
 * Implementación de fuente de datos para entregas de actividades usando API REST de ROBLE
 */
export class ActivitySubmissionApiDataSource implements IActivitySubmissionDataSource {
  private databaseService: DatabaseService;

  constructor(databaseService: DatabaseService) {
    this.databaseService = databaseService;
  }

  /**
   * Establece el token de autenticación
   */
  setAuthToken(token: string) {
    this.databaseService.setAuthToken(token);
  }

  async getById(id: string): Promise<any | null> {
    const submissions = await this.databaseService.read('activity_submissions', { _id: id });
    return submissions.length > 0 ? submissions[0] : null;
  }

  async getByActivityId(activityId: string): Promise<any[]> {
    return await this.databaseService.read('activity_submissions', { activity_id: activityId });
  }

  async getByUserId(userId: string): Promise<any[]> {
    return await this.databaseService.read('activity_submissions', { user_id: userId });
  }

  async getByGroupId(groupId: string): Promise<any[]> {
    return await this.databaseService.read('activity_submissions', { group_id: groupId });
  }

  async getByActivityIdAndUserId(activityId: string, userId: string): Promise<any[]> {
    return await this.databaseService.read('activity_submissions', {
      activity_id: activityId,
      user_id: userId,
    });
  }

  async create(submission: any): Promise<any> {
    // Agregar submitted_at si no está presente
    const submissionWithTimestamp = {
      ...submission,
      submitted_at: submission.submitted_at || new Date().toISOString(),
    };

    const inserted = await this.databaseService.insert('activity_submissions', [submissionWithTimestamp]);
    if (inserted.length === 0) {
      throw new Error('No se pudo crear la entrega');
    }
    return inserted[0];
  }

  async update(id: string, submission: any): Promise<any> {
    return await this.databaseService.update('activity_submissions', '_id', id, submission);
  }

  async delete(id: string): Promise<boolean> {
    try {
      await this.databaseService.delete('activity_submissions', '_id', id);
      return true;
    } catch (error) {
      return false;
    }
  }
}

