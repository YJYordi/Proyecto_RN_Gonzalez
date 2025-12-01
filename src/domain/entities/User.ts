/**
 * Entidad de Usuario
 * Representa un usuario en el sistema
 */
export interface User {
  _id: string;
  auth_id: string; // ID del sistema de autenticación de ROBLE (viene del token JWT)
  email: string;
  name: string;
  created_at: Date;
}

