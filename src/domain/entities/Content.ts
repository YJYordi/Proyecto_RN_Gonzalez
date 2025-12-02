/**
 * Entidad de Contenido
 * Representa contenido (archivo, URL o texto) dentro de un curso
 */
export interface Content {
  _id: string;
  course_id: string;
  category_id?: string;
  title: string;
  description?: string;
  type: 'file' | 'url' | 'text';
  content: string; // URL del archivo, URL externa, o texto según el tipo
  created_by: string;
  created_at: Date;
  updated_at?: Date;
  order?: number;
  is_visible: boolean;
}

