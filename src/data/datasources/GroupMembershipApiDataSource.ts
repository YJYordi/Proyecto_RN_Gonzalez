import { IGroupMembershipDataSource } from './IGroupMembershipDataSource';
import { DatabaseService } from '../../infrastructure/api/databaseService';

/**
 * Implementación de fuente de datos para membresías de grupo usando API REST de ROBLE
 */
export class GroupMembershipApiDataSource implements IGroupMembershipDataSource {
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

  async getByGroupId(groupId: string): Promise<any[]> {
    return await this.databaseService.read('group_memberships', { group_id: groupId });
  }

  async getByUserId(userId: string): Promise<any[]> {
    return await this.databaseService.read('group_memberships', { user_id: userId });
  }

  async getById(id: string): Promise<any | null> {
    const memberships = await this.databaseService.read('group_memberships', { _id: id });
    return memberships.length > 0 ? memberships[0] : null;
  }

  async create(membership: any): Promise<any> {
    // Agregar created_at si no está presente
    const membershipWithTimestamp = {
      ...membership,
      created_at: membership.created_at || new Date().toISOString(),
    };
    
    const inserted = await this.databaseService.insert('group_memberships', [membershipWithTimestamp]);
    if (inserted.length === 0) {
      throw new Error('No se pudo crear la membresía del grupo');
    }
    return inserted[0];
  }

  async update(id: string, membership: any): Promise<any> {
    return await this.databaseService.update('group_memberships', '_id', id, membership);
  }

  async delete(id: string): Promise<boolean> {
    try {
      await this.databaseService.delete('group_memberships', '_id', id);
      return true;
    } catch (error) {
      return false;
    }
  }

  async addStudentToGroup(groupId: string, userId: string): Promise<any> {
    // El datasource solo crea la membresía, la validación está en el repositorio
    const membership = {
      group_id: groupId,
      user_id: userId,
    };

    return await this.create(membership);
  }

  async removeStudentFromGroup(groupId: string, userId: string): Promise<boolean> {
    // El datasource busca y elimina la membresía, la validación está en el repositorio
    const memberships = await this.getByGroupId(groupId);
    const userMembership = memberships.find(
      (membership) => membership.user_id === userId
    );

    if (!userMembership) {
      return false;
    }

    return await this.delete(userMembership._id);
  }

  async leaveGroup(groupId: string, userId: string): Promise<boolean> {
    // El datasource busca y elimina la membresía, la validación está en el repositorio
    const memberships = await this.getByGroupId(groupId);
    const userMembership = memberships.find(
      (membership) => membership.user_id === userId
    );

    if (!userMembership) {
      return false;
    }

    return await this.delete(userMembership._id);
  }
}

