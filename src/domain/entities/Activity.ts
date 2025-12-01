/**
 * Entidad de Actividad
 * Representa una actividad dentro de una categoría
 */
export interface Activity {
  _id: string;
  name: string;
  description: string;
  category_id: string;
  duration_minutes: number;
  visibility: boolean; // true = visible, false = oculto
  due_date?: Date; // Fecha y hora de entrega (opcional)
  created_at: Date;
}

