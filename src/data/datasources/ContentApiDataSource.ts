import { IContentDataSource } from './IContentDataSource';
import { DatabaseService } from '../../infrastructure/api/databaseService';

/**
 * Implementación de fuente de datos para contenido usando API REST de ROBLE
 */
export class ContentApiDataSource implements IContentDataSource {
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
    return await this.databaseService.read('content', { course_id: courseId });
  }

  async getByCategoryId(categoryId: string): Promise<any[]> {
    return await this.databaseService.read('content', { category_id: categoryId });
  }

  async getById(id: string): Promise<any | null> {
    const contents = await this.databaseService.read('content', { _id: id });
    return contents.length > 0 ? contents[0] : null;
  }

  async create(content: any): Promise<any> {
    const contentWithTimestamp = {
      ...content,
      created_at: content.created_at || new Date().toISOString(),
      is_visible: content.is_visible !== undefined ? content.is_visible : true,
    };
    
    const inserted = await this.databaseService.insert('content', [contentWithTimestamp]);
    if (inserted.length === 0) {
      throw new Error('No se pudo crear el contenido');
    }
    return inserted[0];
  }

  async update(id: string, content: any): Promise<any> {
    const updateData = {
      ...content,
      updated_at: new Date().toISOString(),
    };
    return await this.databaseService.update('content', '_id', id, updateData);
  }

  async delete(id: string): Promise<boolean> {
    return await this.databaseService.delete('content', '_id', id);
  }
}

