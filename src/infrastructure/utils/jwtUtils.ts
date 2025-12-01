/**
 * Utilidades para trabajar con tokens JWT
 */

/**
 * Decodifica base64 en React Native
 */
function base64Decode(str: string): string {
  try {
    // En React Native, usamos Buffer o una implementación manual
    // Para compatibilidad, usamos una función que funciona en ambos entornos
    if (typeof atob !== 'undefined') {
      // Navegador
      return atob(str.replace(/-/g, '+').replace(/_/g, '/'));
    } else {
      // React Native - decodificación manual de base64
      const chars = 'ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789+/=';
      let output = '';
      str = str.replace(/-/g, '+').replace(/_/g, '/');
      
      for (let i = 0; i < str.length; i += 4) {
        const enc1 = chars.indexOf(str.charAt(i));
        const enc2 = chars.indexOf(str.charAt(i + 1));
        const enc3 = chars.indexOf(str.charAt(i + 2));
        const enc4 = chars.indexOf(str.charAt(i + 3));
        
        const chr1 = (enc1 << 2) | (enc2 >> 4);
        const chr2 = ((enc2 & 15) << 4) | (enc3 >> 2);
        const chr3 = ((enc3 & 3) << 6) | enc4;
        
        output += String.fromCharCode(chr1);
        if (enc3 !== 64) output += String.fromCharCode(chr2);
        if (enc4 !== 64) output += String.fromCharCode(chr3);
      }
      
      return output;
    }
  } catch (error) {
    console.error('Error al decodificar base64:', error);
    return '';
  }
}

/**
 * Decodifica un token JWT sin verificar la firma
 * Solo extrae el payload
 */
export function decodeJWT(token: string): any | null {
  try {
    const parts = token.split('.');
    if (parts.length !== 3) {
      return null;
    }

    const payload = parts[1];
    const decoded = base64Decode(payload);
    if (!decoded) {
      return null;
    }
    return JSON.parse(decoded);
  } catch (error) {
    console.error('Error al decodificar JWT:', error);
    return null;
  }
}

/**
 * Obtiene el user_id de un token JWT
 */
export function getUserIdFromToken(token: string | null): string | null {
  if (!token) {
    return null;
  }

  const decoded = decodeJWT(token);
  if (!decoded) {
    console.error('❌ No se pudo decodificar el token JWT');
    return null;
  }

  console.log('🔍 Token JWT decodificado:', JSON.stringify(decoded, null, 2));
  console.log('🔍 Campos disponibles en el token:', Object.keys(decoded));
  console.log('🔍 Valores de campos relevantes:', {
    user_id: decoded.user_id,
    userId: decoded.userId,
    sub: decoded.sub,
    id: decoded.id,
    _id: decoded._id,
    uid: decoded.uid,
  });

  // El user_id puede estar en diferentes campos según la implementación de ROBLE
  // IMPORTANTE: El ID que necesitamos es el que ROBLE usa como identificador único en su sistema de autenticación
  // Este ID debe coincidir con el que se guarda en auth_id en la tabla users
  // Intentamos los campos más comunes, pero priorizamos los que ROBLE suele usar
  const userId = decoded.user_id || decoded.userId || decoded.sub || decoded.uid || decoded.id || decoded._id || null;
  
  if (userId) {
    console.log('✅ userId extraído del token:', userId);
    console.log('✅ Tipo de userId:', typeof userId);
  } else {
    console.warn('⚠️ No se encontró userId en el token. Campos disponibles:', Object.keys(decoded));
    console.warn('⚠️ Contenido completo del token:', JSON.stringify(decoded, null, 2));
  }
  
  return userId;
}

