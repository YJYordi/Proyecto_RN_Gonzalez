import { Group } from '../entities';

/**
 * Interfaz del repositorio de Grupos
 * Define los contratos para las operaciones de grupos
 */
export interface IGroupRepository {
  /**
   * Obtiene todos los grupos de una categoría
   */
  getByCategoryId(categoryId: string): Promise<Group[]>;

  /**
   * Obtiene un grupo por su ID
   */
  getById(id: string): Promise<Group | null>;

  /**
   * Crea un nuevo grupo
   */
  create(group: Omit<Group, '_id' | 'created_at'>): Promise<Group>;

  /**
   * Actualiza un grupo existente
   */
  update(id: string, group: Partial<Group>): Promise<Group>;

  /**
   * Elimina un grupo
   */
  delete(id: string): Promise<boolean>;
}

