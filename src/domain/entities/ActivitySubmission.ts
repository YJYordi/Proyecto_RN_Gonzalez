/**
 * Entidad de Entrega de Actividad
 * Representa una entrega realizada por un estudiante para una actividad
 */
export interface ActivitySubmission {
  _id: string;
  activity_id: string;
  user_id: string;
  group_id?: string; // Opcional, para entregas grupales
  type: 'file' | 'url' | 'text';
  content: string; // URL para file/url, texto para text
  submitted_at: Date;
  grade?: number; // Opcional, para calificación del profesor
  feedback?: string; // Opcional, retroalimentación del profesor
}

