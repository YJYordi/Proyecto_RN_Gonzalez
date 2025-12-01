import { Course } from '../../domain/entities';
import { ICourseRepository } from '../../domain/repositories';
import { ICourseDataSource } from '../datasources/ICourseDataSource';
import { CourseModel } from '../models';

/**
 * Implementación del repositorio de cursos
 * Conecta el dominio con la capa de datos
 */
export class CourseRepositoryImpl implements ICourseRepository {
  constructor(private dataSource: ICourseDataSource) {}

  async getAll(): Promise<Course[]> {
    const data = await this.dataSource.getAll();
    return data.map((item) => CourseModel.fromJSON(item));
  }

  async getById(id: string): Promise<Course | null> {
    const data = await this.dataSource.getById(id);
    if (!data) return null;
    return CourseModel.fromJSON(data);
  }

  async getByCreatorId(creatorId: string): Promise<Course[]> {
    const data = await this.dataSource.getByCreatorId(creatorId);
    return data.map((item) => CourseModel.fromJSON(item));
  }

  async create(course: Omit<Course, '_id' | 'created_at'>): Promise<Course> {
    const data = await this.dataSource.create(course);
    return CourseModel.fromJSON(data);
  }

  async update(id: string, course: Partial<Course>): Promise<Course> {
    const data = await this.dataSource.update(id, course);
    return CourseModel.fromJSON(data);
  }

  async delete(id: string): Promise<boolean> {
    return await this.dataSource.delete(id);
  }
}

