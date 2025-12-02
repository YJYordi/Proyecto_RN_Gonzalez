import { ActivitySubmission } from '../entities';

/**
 * Interfaz del repositorio de entregas de actividades
 * Define las operaciones que se pueden realizar sobre las entregas
 */
export interface IActivitySubmissionRepository {
  getById(id: string): Promise<ActivitySubmission | null>;
  getByActivityId(activityId: string): Promise<ActivitySubmission[]>;
  getByUserId(userId: string): Promise<ActivitySubmission[]>;
  getByGroupId(groupId: string): Promise<ActivitySubmission[]>;
  getByActivityIdAndUserId(activityId: string, userId: string): Promise<ActivitySubmission[]>;
  create(submission: Omit<ActivitySubmission, '_id' | 'submitted_at'>): Promise<ActivitySubmission>;
  update(id: string, submission: Partial<ActivitySubmission>): Promise<ActivitySubmission>;
  delete(id: string): Promise<boolean>;
}

