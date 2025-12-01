import { Group } from '../../domain/entities';
import { IGroupRepository } from '../../domain/repositories';
import { IGroupDataSource } from '../datasources/IGroupDataSource';
import { GroupModel } from '../models';

/**
 * Implementación del repositorio de grupos
 * Conecta el dominio con la capa de datos
 */
export class GroupRepositoryImpl implements IGroupRepository {
  constructor(private dataSource: IGroupDataSource) {}

  async getByCategoryId(categoryId: string): Promise<Group[]> {
    const data = await this.dataSource.getByCategoryId(categoryId);
    return data.map((item) => GroupModel.fromJSON(item));
  }

  async getById(id: string): Promise<Group | null> {
    const data = await this.dataSource.getById(id);
    if (!data) return null;
    return GroupModel.fromJSON(data);
  }

  async create(group: Omit<Group, '_id' | 'created_at'>): Promise<Group> {
    const data = await this.dataSource.create(group);
    return GroupModel.fromJSON(data);
  }

  async update(id: string, group: Partial<Group>): Promise<Group> {
    const data = await this.dataSource.update(id, group);
    return GroupModel.fromJSON(data);
  }

  async delete(id: string): Promise<boolean> {
    return await this.dataSource.delete(id);
  }
}

