import { CourseMembership } from '../../domain/entities';
import { ICourseMembershipRepository } from '../../domain/repositories';
import { ICourseMembershipDataSource } from '../datasources/ICourseMembershipDataSource';
import { CourseMembershipModel } from '../models';

/**
 * Implementación del repositorio de membresías de curso
 * Conecta el dominio con la capa de datos
 */
export class CourseMembershipRepositoryImpl implements ICourseMembershipRepository {
  constructor(private dataSource: ICourseMembershipDataSource) {}

  async getByCourseId(courseId: string): Promise<CourseMembership[]> {
    const data = await this.dataSource.getByCourseId(courseId);
    return data.map((item) => CourseMembershipModel.fromJSON(item));
  }

  async getByUserId(userId: string): Promise<CourseMembership[]> {
    const data = await this.dataSource.getByUserId(userId);
    return data.map((item) => CourseMembershipModel.fromJSON(item));
  }

  async getById(id: string): Promise<CourseMembership | null> {
    const data = await this.dataSource.getById(id);
    if (!data) return null;
    return CourseMembershipModel.fromJSON(data);
  }

  async create(membership: Omit<CourseMembership, '_id' | 'created_at'>): Promise<CourseMembership> {
    const data = await this.dataSource.create(membership);
    return CourseMembershipModel.fromJSON(data);
  }

  async update(id: string, membership: Partial<CourseMembership>): Promise<CourseMembership> {
    const data = await this.dataSource.update(id, membership);
    return CourseMembershipModel.fromJSON(data);
  }

  async delete(id: string): Promise<boolean> {
    return await this.dataSource.delete(id);
  }
}

