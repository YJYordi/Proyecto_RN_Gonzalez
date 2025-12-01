import { Group } from '../../domain/entities';

/**
 * Modelo de datos para Group
 * Puede incluir transformaciones entre el formato de la API y las entidades del dominio
 */
export class GroupModel implements Group {
  _id: string;
  name: string;
  category_id: string;
  created_at: Date;

  constructor(data: any) {
    this._id = data._id;
    this.name = data.name;
    this.category_id = data.category_id;
    this.created_at = new Date(data.created_at);
  }

  /**
   * Mapea datos desde JSON de la API a un modelo
   */
  static fromJSON(json: any): GroupModel {
    return new GroupModel({
      _id: json._id,
      name: json.name,
      category_id: json.category_id,
      created_at: json.created_at,
    });
  }

  /**
   * Convierte el modelo a JSON para enviar a la API
   */
  toJSON(): any {
    return {
      _id: this._id,
      name: this.name,
      category_id: this.category_id,
      created_at: this.created_at.toISOString(),
    };
  }
}

