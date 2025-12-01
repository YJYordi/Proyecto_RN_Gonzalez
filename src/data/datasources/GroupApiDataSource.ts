import { IGroupDataSource } from './IGroupDataSource';
import { DatabaseService } from '../../infrastructure/api/databaseService';

/**
 * Implementación de fuente de datos para grupos usando API REST de ROBLE
 */
export class GroupApiDataSource implements IGroupDataSource {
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

  async getByCategoryId(categoryId: string): Promise<any[]> {
    if (__DEV__) {
      console.log(`🔍 GroupApiDataSource.getByCategoryId: Buscando grupos con category_id = "${categoryId}"`);
    }
    
    const groups = await this.databaseService.read('groups', { category_id: categoryId });
    
    if (__DEV__) {
      console.log(`📊 GroupApiDataSource.getByCategoryId: Se encontraron ${groups.length} grupos`);
      if (groups.length > 0) {
        console.log(`   Grupos encontrados:`, groups.map((g: any) => ({ id: g._id, name: g.name, category_id: g.category_id })));
      }
    }
    
    return groups;
  }

  async getById(id: string): Promise<any | null> {
    const groups = await this.databaseService.read('groups', { _id: id });
    return groups.length > 0 ? groups[0] : null;
  }

  async create(group: any): Promise<any> {
    // Validar campos requeridos
    if (!group.name || !group.category_id) {
      throw new Error('Faltan campos requeridos: name y category_id son obligatorios');
    }
    
    // Agregar created_at si no está presente
    const groupWithTimestamp = {
      name: group.name.trim(),
      category_id: group.category_id,
      created_at: group.created_at || new Date().toISOString(),
    };
    
    if (__DEV__) {
      console.log(`📤 GroupApiDataSource.create: Enviando grupo a la API:`, groupWithTimestamp);
    }
    
    const inserted = await this.databaseService.insert('groups', [groupWithTimestamp]);
    if (inserted.length === 0) {
      throw new Error('No se pudo crear el grupo');
    }
    
    if (__DEV__) {
      console.log(`✅ GroupApiDataSource.create: Grupo creado exitosamente:`, inserted[0]);
    }
    
    return inserted[0];
  }

  async update(id: string, group: any): Promise<any> {
    return await this.databaseService.update('groups', '_id', id, group);
  }

  async delete(id: string): Promise<boolean> {
    try {
      await this.databaseService.delete('groups', '_id', id);
      return true;
    } catch (error) {
      return false;
    }
  }
}
