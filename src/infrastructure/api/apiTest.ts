/**
 * Archivo de test para verificar la conexión a la API de ROBLE
 * 
 * Este archivo contiene funciones de prueba para verificar:
 * - Login y obtención de tokens
 * - Creación de cursos
 * - Lectura de datos
 * - Actualización y eliminación
 * 
 * Para ejecutar los tests, importa y llama las funciones desde la consola o un componente de prueba
 */

import { ApiClient } from './apiClient';
import { DatabaseService } from './databaseService';
import { AuthApiDataSource } from '../../data/datasources/AuthApiDataSource';
import { AppConfig } from '../config/appConfig';

/**
 * Test 1: Verificar login y obtención de tokens
 */
export async function testLogin(email: string, password: string) {
  console.log('=== TEST 1: Login ===');
  try {
    const authDataSource = new AuthApiDataSource(
      AppConfig.auth.baseUrl,
      AppConfig.auth.dbName
    );

    console.log('Intentando login con:', { email });
    const response = await authDataSource.login({ email, password });

    console.log('✅ Login exitoso');
    console.log('AccessToken recibido:', response.accessToken ? 'Sí' : 'No');
    console.log('RefreshToken recibido:', response.refreshToken ? 'Sí' : 'No');
    console.log('Longitud del AccessToken:', response.accessToken?.length || 0);

    return {
      success: true,
      accessToken: response.accessToken,
      refreshToken: response.refreshToken,
    };
  } catch (error: any) {
    console.error('❌ Error en login:', error.message);
    return {
      success: false,
      error: error.message,
    };
  }
}

/**
 * Test 2: Verificar creación de curso
 */
export async function testCreateCourse(accessToken: string, creatorId: string) {
  console.log('=== TEST 2: Crear Curso ===');
  try {
    const apiClient = new ApiClient(AppConfig.api.baseUrl);
    apiClient.setAuthToken(accessToken);

    const databaseService = new DatabaseService(apiClient);

    const testCourse = {
      name: `Curso de Prueba ${Date.now()}`,
      description: 'Este es un curso de prueba para verificar la conexión a la API',
      creator_id: creatorId,
      created_at: new Date().toISOString(),
    };

    console.log('Datos del curso a crear:', testCourse);
    console.log('Endpoint:', `/${AppConfig.auth.dbName}/insert`);

    const response = await databaseService.insert('courses', [testCourse]);

    console.log('✅ Curso creado exitosamente');
    console.log('Curso insertado:', response[0]);
    console.log('ID del curso:', response[0]?._id);

    return {
      success: true,
      course: response[0],
    };
  } catch (error: any) {
    console.error('❌ Error al crear curso:', error.message);
    if (error.message.includes('inserted')) {
      console.error('Detalles del error:', error);
    }
    return {
      success: false,
      error: error.message,
    };
  }
}

/**
 * Test 3: Verificar lectura de cursos
 */
export async function testReadCourses(accessToken: string) {
  console.log('=== TEST 3: Leer Cursos ===');
  try {
    const apiClient = new ApiClient(AppConfig.api.baseUrl);
    apiClient.setAuthToken(accessToken);

    const databaseService = new DatabaseService(apiClient);

    console.log('Leyendo todos los cursos...');
    const courses = await databaseService.read('courses');

    console.log('✅ Cursos leídos exitosamente');
    console.log('Número de cursos:', courses.length);
    if (courses.length > 0) {
      console.log('Primer curso:', {
        _id: courses[0]._id,
        name: courses[0].name,
        creator_id: courses[0].creator_id,
      });
    }

    return {
      success: true,
      courses,
      count: courses.length,
    };
  } catch (error: any) {
    console.error('❌ Error al leer cursos:', error.message);
    return {
      success: false,
      error: error.message,
    };
  }
}

/**
 * Test 4: Verificar actualización de curso
 */
export async function testUpdateCourse(accessToken: string, courseId: string) {
  console.log('=== TEST 4: Actualizar Curso ===');
  try {
    const apiClient = new ApiClient(AppConfig.api.baseUrl);
    apiClient.setAuthToken(accessToken);

    const databaseService = new DatabaseService(apiClient);

    const updates = {
      description: `Descripción actualizada ${new Date().toISOString()}`,
    };

    console.log('Actualizando curso:', courseId);
    console.log('Actualizaciones:', updates);

    const updated = await databaseService.update('courses', '_id', courseId, updates);

    console.log('✅ Curso actualizado exitosamente');
    console.log('Curso actualizado:', updated);

    return {
      success: true,
      course: updated,
    };
  } catch (error: any) {
    console.error('❌ Error al actualizar curso:', error.message);
    return {
      success: false,
      error: error.message,
    };
  }
}

/**
 * Test 5: Verificar eliminación de curso
 */
export async function testDeleteCourse(accessToken: string, courseId: string) {
  console.log('=== TEST 5: Eliminar Curso ===');
  try {
    const apiClient = new ApiClient(AppConfig.api.baseUrl);
    apiClient.setAuthToken(accessToken);

    const databaseService = new DatabaseService(apiClient);

    console.log('Eliminando curso:', courseId);

    const deleted = await databaseService.delete('courses', '_id', courseId);

    console.log('✅ Curso eliminado exitosamente');
    console.log('Curso eliminado:', deleted);

    return {
      success: true,
      course: deleted,
    };
  } catch (error: any) {
    console.error('❌ Error al eliminar curso:', error.message);
    return {
      success: false,
      error: error.message,
    };
  }
}

/**
 * Test completo: Ejecuta todos los tests en secuencia
 */
export async function runAllTests(email: string, password: string, creatorId: string) {
  console.log('🚀 Iniciando tests completos de la API...\n');

  // Test 1: Login
  const loginResult = await testLogin(email, password);
  if (!loginResult.success || !loginResult.accessToken) {
    console.error('❌ No se pudo completar el login. Abortando tests.');
    return;
  }

  const accessToken = loginResult.accessToken;
  console.log('\n');

  // Test 2: Crear curso
  const createResult = await testCreateCourse(accessToken, creatorId);
  if (!createResult.success) {
    console.error('❌ No se pudo crear el curso. Continuando con otros tests...');
  }
  console.log('\n');

  const courseId = createResult.course?._id;

  // Test 3: Leer cursos
  await testReadCourses(accessToken);
  console.log('\n');

  // Test 4: Actualizar curso (solo si se creó exitosamente)
  if (courseId) {
    await testUpdateCourse(accessToken, courseId);
    console.log('\n');
  }

  // Test 5: Eliminar curso (solo si se creó exitosamente)
  if (courseId) {
    await testDeleteCourse(accessToken, courseId);
    console.log('\n');
  }

  console.log('✅ Tests completados');
}

/**
 * Test rápido: Solo login y creación de curso
 */
export async function quickTest(email: string, password: string, creatorId: string) {
  console.log('🚀 Test rápido de la API...\n');

  const loginResult = await testLogin(email, password);
  if (!loginResult.success || !loginResult.accessToken) {
    return loginResult;
  }

  console.log('\n');
  const createResult = await testCreateCourse(loginResult.accessToken, creatorId);

  return {
    login: loginResult,
    createCourse: createResult,
  };
}

