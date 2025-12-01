import { ICourseMembershipDataSource } from './ICourseMembershipDataSource';
import { DatabaseService } from '../../infrastructure/api/databaseService';

/**
 * Implementación de fuente de datos para membresías de curso usando API REST de ROBLE
 */
export class CourseMembershipApiDataSource implements ICourseMembershipDataSource {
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

  async getByCourseId(courseId: string): Promise<any[]> {
    return await this.databaseService.read('course_memberships', { course_id: courseId });
  }

  async getByUserId(userId: string): Promise<any[]> {
    return await this.databaseService.read('course_memberships', { user_id: userId });
  }

  async getById(id: string): Promise<any | null> {
    const memberships = await this.databaseService.read('course_memberships', { _id: id });
    return memberships.length > 0 ? memberships[0] : null;
  }

  async create(membership: any): Promise<any> {
    // Agregar created_at si no está presente
    const membershipWithTimestamp = {
      ...membership,
      created_at: membership.created_at || new Date().toISOString(),
    };
    
    const inserted = await this.databaseService.insert('course_memberships', [membershipWithTimestamp]);
    if (inserted.length === 0) {
      throw new Error('No se pudo crear la membresía del curso');
    }
    return inserted[0];
  }

  async update(id: string, membership: any): Promise<any> {
    return await this.databaseService.update('course_memberships', '_id', id, membership);
  }

  async delete(id: string): Promise<boolean> {
    try {
      await this.databaseService.delete('course_memberships', '_id', id);
      return true;
    } catch (error) {
      return false;
    }
  }
}

