import { Category } from '../../domain/entities';
import { ICategoryRepository } from '../../domain/repositories';
import { ICategoryDataSource } from '../datasources/ICategoryDataSource';
import { CategoryModel } from '../models';

/**
 * Implementación del repositorio de categorías
 * Conecta el dominio con la capa de datos
 */
export class CategoryRepositoryImpl implements ICategoryRepository {
  constructor(private dataSource: ICategoryDataSource) {}

  async getByCourseId(courseId: string): Promise<Category[]> {
    const data = await this.dataSource.getByCourseId(courseId);
    return data.map((item) => CategoryModel.fromJSON(item));
  }

  async getById(id: string): Promise<Category | null> {
    const data = await this.dataSource.getById(id);
    if (!data) return null;
    return CategoryModel.fromJSON(data);
  }

  async create(category: Omit<Category, '_id' | 'created_at'>): Promise<Category> {
    const data = await this.dataSource.create(category);
    return CategoryModel.fromJSON(data);
  }

  async update(id: string, category: Partial<Category>): Promise<Category> {
    const data = await this.dataSource.update(id, category);
    return CategoryModel.fromJSON(data);
  }

  async delete(id: string): Promise<boolean> {
    return await this.dataSource.delete(id);
  }
}

