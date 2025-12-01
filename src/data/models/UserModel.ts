import { User } from '../../domain/entities';

/**
 * Modelo de datos para User
 * Puede incluir transformaciones entre el formato de la API y las entidades del dominio
 */
export class UserModel implements User {
  _id: string;
  auth_id: string;
  email: string;
  name: string;
  created_at: Date;

  constructor(data: any) {
    this._id = data._id;
    this.auth_id = data.auth_id;
    this.email = data.email;
    this.name = data.name;
    this.created_at = new Date(data.created_at);
  }

  /**
   * Mapea datos desde JSON de la API a un modelo
   */
  static fromJSON(json: any): UserModel {
    return new UserModel({
      _id: json._id,
      auth_id: json.auth_id,
      email: json.email,
      name: json.name,
      created_at: json.created_at,
    });
  }

  /**
   * Convierte el modelo a JSON para enviar a la API
   */
  toJSON(): any {
    return {
      _id: this._id,
      auth_id: this.auth_id,
      email: this.email,
      name: this.name,
      created_at: this.created_at.toISOString(),
    };
  }
}

