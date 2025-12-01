/**
 * Interfaz de fuente de datos para membresías de grupo
 * Define cómo se obtienen los datos desde la API o almacenamiento local
 */
export interface IGroupMembershipDataSource {
  getByGroupId(groupId: string): Promise<any[]>;
  getByUserId(userId: string): Promise<any[]>;
  getById(id: string): Promise<any | null>;
  create(membership: any): Promise<any>;
  update(id: string, membership: any): Promise<any>;
  delete(id: string): Promise<boolean>;
  addStudentToGroup(groupId: string, userId: string): Promise<any>;
  removeStudentFromGroup(groupId: string, userId: string): Promise<boolean>;
  leaveGroup(groupId: string, userId: string): Promise<boolean>;
}

