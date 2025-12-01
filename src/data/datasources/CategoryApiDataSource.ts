import { ICategoryDataSource } from './ICategoryDataSource';
import { DatabaseService } from '../../infrastructure/api/databaseService';

/**
 * Implementación de fuente de datos para categorías usando API REST de ROBLE
 */
export class CategoryApiDataSource implements ICategoryDataSource {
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
    return await this.databaseService.read('categories', { course_id: courseId });
  }

  async getById(id: string): Promise<any | null> {
    const categories = await this.databaseService.read('categories', { _id: id });
    return categories.length > 0 ? categories[0] : null;
  }

  async create(category: any): Promise<any> {
    // Agregar created_at si no está presente
    const categoryWithTimestamp = {
      ...category,
      created_at: category.created_at || new Date().toISOString(),
    };
    
    const inserted = await this.databaseService.insert('categories', [categoryWithTimestamp]);
    if (inserted.length === 0) {
      throw new Error('No se pudo crear la categoría');
    }
    return inserted[0];
  }

  async update(id: string, category: any): Promise<any> {
    return await this.databaseService.update('categories', '_id', id, category);
  }

  async delete(id: string): Promise<boolean> {
    try {
      await this.databaseService.delete('categories', '_id', id);
      return true;
    } catch (error) {
      return false;
    }
  }
}
