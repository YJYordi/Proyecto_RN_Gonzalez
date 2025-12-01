import { GroupMembership } from '../../domain/entities';

/**
 * Modelo de datos para GroupMembership
 * Puede incluir transformaciones entre el formato de la API y las entidades del dominio
 */
export class GroupMembershipModel implements GroupMembership {
  _id: string;
  group_id: string;
  user_id: string;
  created_at: Date;

  constructor(data: any) {
    this._id = data._id;
    this.group_id = data.group_id;
    this.user_id = data.user_id;
    this.created_at = new Date(data.created_at);
  }

  /**
   * Mapea datos desde JSON de la API a un modelo
   */
  static fromJSON(json: any): GroupMembershipModel {
    return new GroupMembershipModel({
      _id: json._id,
      group_id: json.group_id,
      user_id: json.user_id,
      created_at: json.created_at,
    });
  }

  /**
   * Convierte el modelo a JSON para enviar a la API
   */
  toJSON(): any {
    return {
      _id: this._id,
      group_id: this.group_id,
      user_id: this.user_id,
      created_at: this.created_at.toISOString(),
    };
  }
}

