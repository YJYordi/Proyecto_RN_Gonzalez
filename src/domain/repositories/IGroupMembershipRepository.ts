import { GroupMembership } from '../entities';

/**
 * Interfaz del repositorio de Membresías de Grupo
 * Define los contratos para las operaciones de membresías de grupo
 */
export interface IGroupMembershipRepository {
  /**
   * Obtiene todas las membresías de un grupo
   */
  getByGroupId(groupId: string): Promise<GroupMembership[]>;

  /**
   * Obtiene todas las membresías de un usuario
   */
  getByUserId(userId: string): Promise<GroupMembership[]>;

  /**
   * Obtiene una membresía por su ID
   */
  getById(id: string): Promise<GroupMembership | null>;

  /**
   * Crea una nueva membresía de grupo
   */
  create(membership: Omit<GroupMembership, '_id' | 'created_at'>): Promise<GroupMembership>;

  /**
   * Actualiza una membresía existente
   */
  update(id: string, membership: Partial<GroupMembership>): Promise<GroupMembership>;

  /**
   * Elimina una membresía
   */
  delete(id: string): Promise<boolean>;

  /**
   * Agrega un estudiante a un grupo
   */
  addStudentToGroup(groupId: string, userId: string): Promise<GroupMembership>;

  /**
   * Elimina un estudiante de un grupo
   */
  removeStudentFromGroup(groupId: string, userId: string): Promise<boolean>;

  /**
   * Permite a un usuario salir de un grupo (autoinscripción)
   */
  leaveGroup(groupId: string, userId: string): Promise<boolean>;
}

