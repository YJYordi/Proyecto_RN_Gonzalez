/**
 * Utilidad para manejar y traducir errores de autenticación a mensajes amigables
 */

export interface AuthError {
  message: string;
  code?: string;
  status?: number;
}

/**
 * Traduce errores de la API a mensajes amigables para el usuario
 */
export const getAuthErrorMessage = (error: any): string => {
  // Si el error es un objeto con message, usarlo directamente
  if (error && typeof error === 'object' && error.message) {
    return getAuthErrorMessage(error.message); // Procesar recursivamente
  }

  // Si el error ya es un string, intentar procesarlo
  let errorMessage = error?.message || error?.toString() || 'Error desconocido';
  
  // Intentar parsear si el mensaje contiene JSON
  try {
    // Si el mensaje es un JSON string, parsearlo
    if (errorMessage.trim().startsWith('{') || errorMessage.trim().startsWith('[')) {
      const parsed = JSON.parse(errorMessage);
      if (parsed.message) {
        return getAuthErrorMessage(parsed.message);
      }
      if (parsed.statusCode === 401) {
        return 'Correo electrónico o contraseña incorrectos. Por favor verifica tus credenciales e intenta nuevamente.';
      }
    }
  } catch (e) {
    // No es JSON válido, continuar con el procesamiento normal
  }
  
  const errorString = errorMessage.toLowerCase();

  // Errores de red/conexión
  if (
    errorString.includes('network') ||
    errorString.includes('fetch') ||
    errorString.includes('failed to fetch') ||
    errorString.includes('network request failed') ||
    errorString.includes('timeout')
  ) {
    return 'No se pudo conectar con el servidor. Por favor verifica tu conexión a internet e intenta nuevamente.';
  }

  // Errores de credenciales (login)
  if (
    errorString.includes('invalid credentials') ||
    errorString.includes('credenciales inválidas') ||
    errorString.includes('wrong password') ||
    errorString.includes('contraseña incorrecta') ||
    errorString.includes('user not found') ||
    errorString.includes('usuario no encontrado') ||
    errorString.includes('unauthorized') ||
    errorString.includes('401')
  ) {
    return 'Correo electrónico o contraseña incorrectos. Por favor verifica tus credenciales e intenta nuevamente.';
  }

  // Errores de email duplicado (signup)
  if (
    errorString.includes('email already exists') ||
    errorString.includes('email ya existe') ||
    errorString.includes('duplicate email') ||
    errorString.includes('email duplicado') ||
    errorString.includes('user already exists') ||
    errorString.includes('usuario ya existe')
  ) {
    return 'Este correo electrónico ya está registrado. Por favor inicia sesión o utiliza otro correo.';
  }

  // Errores de validación de email
  if (
    errorString.includes('invalid email') ||
    errorString.includes('email inválido') ||
    errorString.includes('email format') ||
    errorString.includes('formato de email')
  ) {
    return 'El formato del correo electrónico no es válido. Por favor ingresa un correo válido.';
  }

  // Errores de contraseña
  if (
    errorString.includes('password too short') ||
    errorString.includes('contraseña muy corta') ||
    errorString.includes('password length') ||
    errorString.includes('longitud de contraseña')
  ) {
    return 'La contraseña debe tener al menos 6 caracteres.';
  }

  // Errores de servidor (500, 502, 503, etc.)
  if (
    errorString.includes('500') ||
    errorString.includes('502') ||
    errorString.includes('503') ||
    errorString.includes('internal server error') ||
    errorString.includes('error del servidor')
  ) {
    return 'El servidor está experimentando problemas. Por favor intenta nuevamente en unos momentos.';
  }

  // Errores de servicio no disponible
  if (
    errorString.includes('503') ||
    errorString.includes('service unavailable') ||
    errorString.includes('servicio no disponible')
  ) {
    return 'El servicio no está disponible en este momento. Por favor intenta más tarde.';
  }

  // Errores de token
  if (
    errorString.includes('token') ||
    errorString.includes('access denied') ||
    errorString.includes('acceso denegado') ||
    errorString.includes('403')
  ) {
    return 'Tu sesión ha expirado o no tienes permisos. Por favor inicia sesión nuevamente.';
  }

  // Errores de campos requeridos
  if (
    errorString.includes('required') ||
    errorString.includes('requerido') ||
    errorString.includes('missing') ||
    errorString.includes('faltante')
  ) {
    return 'Por favor completa todos los campos requeridos.';
  }

  // Intentar parsear JSON en el mensaje de error (puede estar en cualquier parte del string)
  try {
    // Buscar JSON en el mensaje (puede estar dentro de corchetes, comillas, o como string directo)
    const jsonMatch = errorMessage.match(/\{[^{}]*(?:\{[^{}]*\}[^{}]*)*\}/);
    if (jsonMatch) {
      const jsonError = JSON.parse(jsonMatch[0]);
      if (jsonError.message) {
        // Si el mensaje del JSON es "Contraseña incorrecta", traducirlo
        if (jsonError.message.toLowerCase().includes('contraseña incorrecta') || 
            jsonError.message.toLowerCase().includes('password') ||
            jsonError.message.toLowerCase().includes('incorrect')) {
          return 'Correo electrónico o contraseña incorrectos. Por favor verifica tus credenciales e intenta nuevamente.';
        }
        return getAuthErrorMessage(jsonError.message); // Procesar recursivamente el mensaje del JSON
      }
      if (jsonError.statusCode === 401) {
        return 'Correo electrónico o contraseña incorrectos. Por favor verifica tus credenciales e intenta nuevamente.';
      }
    }
  } catch (e) {
    // Si no se puede parsear, continuar con el procesamiento normal
  }

  // Si el mensaje contiene "Error al iniciar sesión" o "Error al registrar", extraer el mensaje real
  if (errorMessage.includes('Error al iniciar sesión:')) {
    const actualError = errorMessage.split('Error al iniciar sesión:')[1]?.trim();
    if (actualError) {
      // Intentar extraer JSON del error
      try {
        const jsonMatch = actualError.match(/\{.*\}/);
        if (jsonMatch) {
          const jsonError = JSON.parse(jsonMatch[0]);
          if (jsonError.message) {
            return getAuthErrorMessage(jsonError.message);
          }
        }
      } catch (e) {
        // Continuar con el procesamiento normal
      }
      return getAuthErrorMessage(actualError); // Procesar recursivamente
    }
  }

  if (errorMessage.includes('Error al registrar el usuario:')) {
    const actualError = errorMessage.split('Error al registrar el usuario:')[1]?.trim();
    if (actualError) {
      // Intentar extraer JSON del error
      try {
        const jsonMatch = actualError.match(/\{.*\}/);
        if (jsonMatch) {
          const jsonError = JSON.parse(jsonMatch[0]);
          if (jsonError.message) {
            return getAuthErrorMessage(jsonError.message);
          }
        }
      } catch (e) {
        // Continuar con el procesamiento normal
      }
      return getAuthErrorMessage(actualError); // Procesar recursivamente
    }
  }

  // Si el error es muy técnico o contiene JSON, devolver un mensaje genérico
  if (
    errorMessage.includes('{') ||
    errorMessage.includes('}') ||
    errorMessage.includes('[') ||
    errorMessage.includes(']') ||
    errorMessage.length > 200
  ) {
    return 'Ocurrió un error inesperado. Por favor intenta nuevamente. Si el problema persiste, contacta al soporte.';
  }

  // Si el mensaje parece ser un error técnico de la API, devolver mensaje genérico
  if (
    errorMessage.includes('Error al') ||
    errorMessage.includes('error') ||
    errorMessage.includes('Error')
  ) {
    // Intentar extraer un mensaje más amigable
    const cleanMessage = errorMessage
      .replace(/Error al (iniciar sesión|registrar el usuario):/gi, '')
      .trim();
    
    if (cleanMessage && cleanMessage.length < 100) {
      return cleanMessage;
    }
  }

  // Mensaje genérico por defecto
  return 'Ocurrió un error. Por favor verifica tus datos e intenta nuevamente.';
};

/**
 * Obtiene un título apropiado para el error según el contexto
 */
export const getAuthErrorTitle = (error: any, context: 'login' | 'signup' = 'login'): string => {
  const errorMessage = error?.message || error?.toString() || '';
  const errorString = errorMessage.toLowerCase();

  if (errorString.includes('network') || errorString.includes('fetch')) {
    return 'Error de conexión';
  }

  if (errorString.includes('email already exists') || errorString.includes('email ya existe')) {
    return 'Correo ya registrado';
  }

  if (context === 'login') {
    return 'Error al iniciar sesión';
  }

  return 'Error al registrar';
};

