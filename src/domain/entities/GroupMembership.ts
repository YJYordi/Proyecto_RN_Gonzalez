/**
 * Entidad de Membresía de Grupo
 * Representa la relación entre un usuario y un grupo
 */
export interface GroupMembership {
  _id: string;
  group_id: string;
  user_id: string;
  created_at: Date;
}

