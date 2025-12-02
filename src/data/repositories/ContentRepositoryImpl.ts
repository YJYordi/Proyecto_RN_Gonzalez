import { Content } from '../../domain/entities';
import { IContentRepository } from '../../domain/repositories';
import { IContentDataSource } from '../datasources/IContentDataSource';
import { ContentModel } from '../models';

/**
 * Implementación del repositorio de contenido
 * Conecta el dominio con la capa de datos
 */
export class ContentRepositoryImpl implements IContentRepository {
  constructor(private dataSource: IContentDataSource) {}

  async getByCourseId(courseId: string): Promise<Content[]> {
    const data = await this.dataSource.getByCourseId(courseId);
    return data.map((item) => ContentModel.fromJSON(item));
  }

  async getByCategoryId(categoryId: string): Promise<Content[]> {
    const data = await this.dataSource.getByCategoryId(categoryId);
    return data.map((item) => ContentModel.fromJSON(item));
  }

  async getById(id: string): Promise<Content | null> {
    const data = await this.dataSource.getById(id);
    if (!data) return null;
    return ContentModel.fromJSON(data);
  }

  async create(content: Omit<Content, '_id' | 'created_at'>): Promise<Content> {
    const data = await this.dataSource.create(content);
    return ContentModel.fromJSON(data);
  }

  async update(id: string, content: Partial<Content>): Promise<Content> {
    const data = await this.dataSource.update(id, content);
    return ContentModel.fromJSON(data);
  }

  async delete(id: string): Promise<boolean> {
    return await this.dataSource.delete(id);
  }
}

