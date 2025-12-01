/**
 * Entidad de Grupo
 * Representa un grupo dentro de una categoría
 */
export interface Group {
  _id: string;
  name: string;
  category_id: string;
  created_at: Date;
}

