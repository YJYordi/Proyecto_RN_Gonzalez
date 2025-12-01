import { GroupMembership } from '../../domain/entities';
import { IGroupMembershipRepository } from '../../domain/repositories';
import { IGroupMembershipDataSource } from '../datasources/IGroupMembershipDataSource';
import { GroupMembershipModel } from '../models';

/**
 * Implementación del repositorio de membresías de grupo
 * Conecta el dominio con la capa de datos
 */
export class GroupMembershipRepositoryImpl implements IGroupMembershipRepository {
  constructor(private dataSource: IGroupMembershipDataSource) {}

  async getByGroupId(groupId: string): Promise<GroupMembership[]> {
    const data = await this.dataSource.getByGroupId(groupId);
    return data.map((item) => GroupMembershipModel.fromJSON(item));
  }

  async getByUserId(userId: string): Promise<GroupMembership[]> {
    const data = await this.dataSource.getByUserId(userId);
    return data.map((item) => GroupMembershipModel.fromJSON(item));
  }

  async getById(id: string): Promise<GroupMembership | null> {
    const data = await this.dataSource.getById(id);
    if (!data) return null;
    return GroupMembershipModel.fromJSON(data);
  }

  async create(membership: Omit<GroupMembership, '_id' | 'created_at'>): Promise<GroupMembership> {
    const data = await this.dataSource.create(membership);
    return GroupMembershipModel.fromJSON(data);
  }

  async update(id: string, membership: Partial<GroupMembership>): Promise<GroupMembership> {
    const data = await this.dataSource.update(id, membership);
    return GroupMembershipModel.fromJSON(data);
  }

  async delete(id: string): Promise<boolean> {
    return await this.dataSource.delete(id);
  }

  async addStudentToGroup(groupId: string, userId: string): Promise<GroupMembership> {
    // Validar que el usuario no esté ya en este grupo específico
    const existingMemberships = await this.getByGroupId(groupId);
    const isAlreadyMember = existingMemberships.some(
      (membership) => membership.user_id === userId
    );

    if (isAlreadyMember) {
      throw new Error('El estudiante ya está en este grupo');
    }

    // Crear la membresía usando el datasource
    const data = await this.dataSource.addStudentToGroup(groupId, userId);
    return GroupMembershipModel.fromJSON(data);
  }

  async removeStudentFromGroup(groupId: string, userId: string): Promise<boolean> {
    // Validar que el estudiante esté en el grupo (lógica de negocio en el repositorio)
    const memberships = await this.getByGroupId(groupId);
    const userMembership = memberships.find(
      (membership) => membership.user_id === userId
    );

    if (!userMembership) {
      throw new Error('El estudiante no está en este grupo');
    }

    // Eliminar la membresía usando el datasource
    return await this.dataSource.removeStudentFromGroup(groupId, userId);
  }

  async leaveGroup(groupId: string, userId: string): Promise<boolean> {
    // Validar que el usuario esté en el grupo (lógica de negocio en el repositorio)
    const memberships = await this.getByGroupId(groupId);
    const userMembership = memberships.find(
      (membership) => membership.user_id === userId
    );

    if (!userMembership) {
      throw new Error('No estás en este grupo');
    }

    // Eliminar la membresía usando el datasource
    return await this.dataSource.leaveGroup(groupId, userId);
  }
}

