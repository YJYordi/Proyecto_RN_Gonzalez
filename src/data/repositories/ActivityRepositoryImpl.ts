import { Activity } from '../../domain/entities';
import { IActivityRepository } from '../../domain/repositories';
import { IActivityDataSource } from '../datasources/IActivityDataSource';
import { ActivityModel } from '../models';

/**
 * Implementación del repositorio de actividades
 * Conecta el dominio con la capa de datos
 */
export class ActivityRepositoryImpl implements IActivityRepository {
  constructor(private dataSource: IActivityDataSource) {}

  async getByCategoryId(categoryId: string): Promise<Activity[]> {
    const data = await this.dataSource.getByCategoryId(categoryId);
    return data.map((item) => ActivityModel.fromJSON(item));
  }

  async getById(id: string): Promise<Activity | null> {
    const data = await this.dataSource.getById(id);
    if (!data) return null;
    return ActivityModel.fromJSON(data);
  }

  async create(activity: Omit<Activity, '_id' | 'created_at'>): Promise<Activity> {
    // Convertir due_date de Date a ISO string si existe
    const activityData = {
      ...activity,
      due_date: activity.due_date ? (activity.due_date instanceof Date ? activity.due_date.toISOString() : activity.due_date) : undefined,
    };
    const data = await this.dataSource.create(activityData);
    return ActivityModel.fromJSON(data);
  }

  async update(id: string, activity: Partial<Activity>): Promise<Activity> {
    // Convertir due_date de Date a ISO string si existe
    const activityData = {
      ...activity,
      due_date: activity.due_date !== undefined 
        ? (activity.due_date instanceof Date ? activity.due_date.toISOString() : activity.due_date === null ? null : activity.due_date)
        : undefined,
    };
    const data = await this.dataSource.update(id, activityData);
    return ActivityModel.fromJSON(data);
  }

  async delete(id: string): Promise<boolean> {
    return await this.dataSource.delete(id);
  }
}

