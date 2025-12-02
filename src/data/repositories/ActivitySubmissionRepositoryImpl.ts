import { ActivitySubmission } from '../../domain/entities';
import { IActivitySubmissionRepository } from '../../domain/repositories';
import { IActivitySubmissionDataSource } from '../datasources/IActivitySubmissionDataSource';
import { ActivitySubmissionModel } from '../models';

/**
 * Implementación del repositorio de entregas de actividades
 * Conecta el dominio con la capa de datos
 */
export class ActivitySubmissionRepositoryImpl implements IActivitySubmissionRepository {
  constructor(private dataSource: IActivitySubmissionDataSource) {}

  async getById(id: string): Promise<ActivitySubmission | null> {
    const data = await this.dataSource.getById(id);
    if (!data) return null;
    return ActivitySubmissionModel.fromJSON(data);
  }

  async getByActivityId(activityId: string): Promise<ActivitySubmission[]> {
    const data = await this.dataSource.getByActivityId(activityId);
    return data.map((item) => ActivitySubmissionModel.fromJSON(item));
  }

  async getByUserId(userId: string): Promise<ActivitySubmission[]> {
    const data = await this.dataSource.getByUserId(userId);
    return data.map((item) => ActivitySubmissionModel.fromJSON(item));
  }

  async getByGroupId(groupId: string): Promise<ActivitySubmission[]> {
    const data = await this.dataSource.getByGroupId(groupId);
    return data.map((item) => ActivitySubmissionModel.fromJSON(item));
  }

  async getByActivityIdAndUserId(activityId: string, userId: string): Promise<ActivitySubmission[]> {
    const data = await this.dataSource.getByActivityIdAndUserId(activityId, userId);
    return data.map((item) => ActivitySubmissionModel.fromJSON(item));
  }

  async create(submission: Omit<ActivitySubmission, '_id' | 'submitted_at'>): Promise<ActivitySubmission> {
    const submissionData = {
      ...submission,
      submitted_at: new Date().toISOString(),
    };
    const data = await this.dataSource.create(submissionData);
    return ActivitySubmissionModel.fromJSON(data);
  }

  async update(id: string, submission: Partial<ActivitySubmission>): Promise<ActivitySubmission> {
    const submissionData = {
      ...submission,
      submitted_at: submission.submitted_at
        ? submission.submitted_at instanceof Date
          ? submission.submitted_at.toISOString()
          : submission.submitted_at
        : undefined,
    };
    const data = await this.dataSource.update(id, submissionData);
    return ActivitySubmissionModel.fromJSON(data);
  }

  async delete(id: string): Promise<boolean> {
    return await this.dataSource.delete(id);
  }
}

