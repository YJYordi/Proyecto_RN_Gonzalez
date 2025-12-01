import { ICourseDataSource } from './ICourseDataSource';
import { DatabaseService } from '../../infrastructure/api/databaseService';

/**
 * Implementación de fuente de datos para cursos usando API REST de ROBLE
 */
export class CourseApiDataSource implements ICourseDataSource {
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

  async getAll(): Promise<any[]> {
    return await this.databaseService.read('courses');
  }

  async getById(id: string): Promise<any | null> {
    const courses = await this.databaseService.read('courses', { _id: id });
    return courses.length > 0 ? courses[0] : null;
  }

  async getByCreatorId(creatorId: string): Promise<any[]> {
    return await this.databaseService.read('courses', { creator_id: creatorId });
  }

  async create(course: any): Promise<any> {
    // Agregar created_at si no está presente
    const courseWithTimestamp = {
      ...course,
      created_at: course.created_at || new Date().toISOString(),
    };
    
    const inserted = await this.databaseService.insert('courses', [courseWithTimestamp]);
    if (inserted.length === 0) {
      throw new Error('No se pudo crear el curso');
    }
    return inserted[0];
  }

  async update(id: string, course: any): Promise<any> {
    return await this.databaseService.update('courses', '_id', id, course);
  }

  async delete(id: string): Promise<boolean> {
    try {
      await this.databaseService.delete('courses', '_id', id);
      return true;
    } catch (error) {
      return false;
    }
  }
}
