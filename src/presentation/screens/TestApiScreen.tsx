/**
 * Pantalla de test para verificar la conexión a la API
 * 
 * Esta pantalla permite ejecutar tests manuales de la API de ROBLE
 * Úsala para verificar que todo esté funcionando correctamente
 */

import React, { useState } from 'react';
import {
  View,
  Text,
  TextInput,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  Alert,
  ActivityIndicator,
} from 'react-native';
import { useTheme } from '../hooks/ThemeContext';
import { useAuth } from '../auth/AuthContext';
import {
  testLogin,
  testCreateCourse,
  testReadCourses,
  runAllTests,
  quickTest,
} from '../../infrastructure/api/apiTest';
import { getUserIdFromToken } from '../../infrastructure/utils/jwtUtils';
import { AuthService } from '../../infrastructure/auth/authService';

export const TestApiScreen: React.FC = () => {
  const { colors } = useTheme();
  const { userId } = useAuth();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [loading, setLoading] = useState(false);
  const [results, setResults] = useState<any>(null);
  const [accessToken, setAccessToken] = useState<string | null>(null);

  const handleTestLogin = async () => {
    if (!email.trim() || !password.trim()) {
      Alert.alert('Error', 'Por favor ingresa email y contraseña');
      return;
    }

    setLoading(true);
    try {
      const result = await testLogin(email.trim(), password);
      setResults({ login: result });
      if (result.success && result.accessToken) {
        setAccessToken(result.accessToken);
        Alert.alert('Éxito', 'Login exitoso. Token obtenido.');
      } else {
        Alert.alert('Error', result.error || 'Error en login');
      }
    } catch (error: any) {
      Alert.alert('Error', error.message || 'Error al ejecutar test');
    } finally {
      setLoading(false);
    }
  };

  const handleTestCreateCourse = async () => {
    if (!accessToken) {
      Alert.alert('Error', 'Primero debes hacer login para obtener un token');
      return;
    }

    const creatorId = userId || getUserIdFromToken(accessToken) || 'test_user';
    if (!creatorId) {
      Alert.alert('Error', 'No se pudo obtener el ID del usuario');
      return;
    }

    setLoading(true);
    try {
      const result = await testCreateCourse(accessToken, creatorId);
      setResults((prev: any) => ({ ...prev, createCourse: result }));
      if (result.success) {
        Alert.alert('Éxito', `Curso creado: ${result.course?.name}`);
      } else {
        Alert.alert('Error', result.error || 'Error al crear curso');
      }
    } catch (error: any) {
      Alert.alert('Error', error.message || 'Error al ejecutar test');
    } finally {
      setLoading(false);
    }
  };

  const handleTestReadCourses = async () => {
    if (!accessToken) {
      Alert.alert('Error', 'Primero debes hacer login para obtener un token');
      return;
    }

    setLoading(true);
    try {
      const result = await testReadCourses(accessToken);
      setResults((prev: any) => ({ ...prev, readCourses: result }));
      if (result.success) {
        Alert.alert('Éxito', `Se encontraron ${result.count} cursos`);
      } else {
        Alert.alert('Error', result.error || 'Error al leer cursos');
      }
    } catch (error: any) {
      Alert.alert('Error', error.message || 'Error al ejecutar test');
    } finally {
      setLoading(false);
    }
  };

  const handleQuickTest = async () => {
    if (!email.trim() || !password.trim()) {
      Alert.alert('Error', 'Por favor ingresa email y contraseña');
      return;
    }

    const creatorId = userId || 'test_user';
    setLoading(true);
    try {
      const result = await quickTest(email.trim(), password.trim(), creatorId);
      setResults(result);
      if (result.login.success && result.createCourse.success) {
        Alert.alert('Éxito', 'Test rápido completado exitosamente');
        if (result.login.accessToken) {
          setAccessToken(result.login.accessToken);
        }
      } else {
        Alert.alert('Error', 'El test rápido falló. Revisa la consola para más detalles.');
      }
    } catch (error: any) {
      Alert.alert('Error', error.message || 'Error al ejecutar test');
    } finally {
      setLoading(false);
    }
  };

  const handleRunAllTests = async () => {
    if (!email.trim() || !password.trim()) {
      Alert.alert('Error', 'Por favor ingresa email y contraseña');
      return;
    }

    const creatorId = userId || 'test_user';
    setLoading(true);
    try {
      await runAllTests(email.trim(), password.trim(), creatorId);
      Alert.alert('Éxito', 'Todos los tests completados. Revisa la consola para ver los resultados.');
    } catch (error: any) {
      Alert.alert('Error', error.message || 'Error al ejecutar tests');
    } finally {
      setLoading(false);
    }
  };

  const loadStoredToken = async () => {
    const authService = new AuthService();
    const token = await authService.getAccessToken();
    if (token) {
      setAccessToken(token);
      Alert.alert('Info', 'Token cargado desde AsyncStorage');
    } else {
      Alert.alert('Info', 'No hay token guardado');
    }
  };

  return (
    <ScrollView style={[styles.container, { backgroundColor: colors.background }]}>
      <View style={styles.content}>
        <Text style={[styles.title, { color: colors.text }]}>Test de API ROBLE</Text>
        <Text style={[styles.subtitle, { color: colors.textSecondary }]}>
          Prueba la conexión y funcionalidad de la API
        </Text>

        <View style={[styles.section, { backgroundColor: colors.surface, borderColor: colors.border }]}>
          <Text style={[styles.sectionTitle, { color: colors.text }]}>Credenciales</Text>
          <TextInput
            style={[
              styles.input,
              {
                backgroundColor: colors.inputBackground,
                borderColor: colors.inputBorder,
                color: colors.text,
              },
            ]}
            placeholder="Email"
            placeholderTextColor={colors.textSecondary}
            value={email}
            onChangeText={setEmail}
            keyboardType="email-address"
            autoCapitalize="none"
          />
          <TextInput
            style={[
              styles.input,
              {
                backgroundColor: colors.inputBackground,
                borderColor: colors.inputBorder,
                color: colors.text,
              },
            ]}
            placeholder="Contraseña"
            placeholderTextColor={colors.textSecondary}
            value={password}
            onChangeText={setPassword}
            secureTextEntry
          />
        </View>

        <View style={[styles.section, { backgroundColor: colors.surface, borderColor: colors.border }]}>
          <Text style={[styles.sectionTitle, { color: colors.text }]}>Tests Individuales</Text>

          <TouchableOpacity
            style={[styles.button, { backgroundColor: colors.primary }]}
            onPress={handleTestLogin}
            disabled={loading}
          >
            {loading ? (
              <ActivityIndicator color={colors.onPrimary} />
            ) : (
              <Text style={[styles.buttonText, { color: colors.onPrimary }]}>1. Test Login</Text>
            )}
          </TouchableOpacity>

          <TouchableOpacity
            style={[styles.button, { backgroundColor: colors.primary }]}
            onPress={handleTestCreateCourse}
            disabled={loading || !accessToken}
          >
            {loading ? (
              <ActivityIndicator color={colors.onPrimary} />
            ) : (
              <Text style={[styles.buttonText, { color: colors.onPrimary }]}>
                2. Test Crear Curso
              </Text>
            )}
          </TouchableOpacity>

          <TouchableOpacity
            style={[styles.button, { backgroundColor: colors.primary }]}
            onPress={handleTestReadCourses}
            disabled={loading || !accessToken}
          >
            {loading ? (
              <ActivityIndicator color={colors.onPrimary} />
            ) : (
              <Text style={[styles.buttonText, { color: colors.onPrimary }]}>
                3. Test Leer Cursos
              </Text>
            )}
          </TouchableOpacity>
        </View>

        <View style={[styles.section, { backgroundColor: colors.surface, borderColor: colors.border }]}>
          <Text style={[styles.sectionTitle, { color: colors.text }]}>Tests Completos</Text>

          <TouchableOpacity
            style={[styles.button, { backgroundColor: colors.tertiary }]}
            onPress={handleQuickTest}
            disabled={loading}
          >
            {loading ? (
              <ActivityIndicator color={colors.onTertiary} />
            ) : (
              <Text style={[styles.buttonText, { color: colors.onTertiary }]}>Test Rápido</Text>
            )}
          </TouchableOpacity>

          <TouchableOpacity
            style={[styles.button, { backgroundColor: colors.tertiary }]}
            onPress={handleRunAllTests}
            disabled={loading}
          >
            {loading ? (
              <ActivityIndicator color={colors.onTertiary} />
            ) : (
              <Text style={[styles.buttonText, { color: colors.onTertiary }]}>
                Ejecutar Todos los Tests
              </Text>
            )}
          </TouchableOpacity>
        </View>

        <View style={[styles.section, { backgroundColor: colors.surface, borderColor: colors.border }]}>
          <Text style={[styles.sectionTitle, { color: colors.text }]}>Utilidades</Text>

          <TouchableOpacity
            style={[styles.button, { backgroundColor: colors.secondary }]}
            onPress={loadStoredToken}
          >
            <Text style={[styles.buttonText, { color: colors.onSecondary }]}>
              Cargar Token Guardado
            </Text>
          </TouchableOpacity>

          {accessToken && (
            <View style={styles.tokenInfo}>
              <Text style={[styles.tokenLabel, { color: colors.textSecondary }]}>
                Token disponible:
              </Text>
              <Text style={[styles.tokenValue, { color: colors.text }]} numberOfLines={1}>
                {accessToken.substring(0, 50)}...
              </Text>
            </View>
          )}
        </View>

        {results && (
          <View style={[styles.section, { backgroundColor: colors.surface, borderColor: colors.border }]}>
            <Text style={[styles.sectionTitle, { color: colors.text }]}>Resultados</Text>
            <Text style={[styles.results, { color: colors.textSecondary }]}>
              {JSON.stringify(results, null, 2)}
            </Text>
          </View>
        )}
      </View>
    </ScrollView>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  content: {
    padding: 20,
  },
  title: {
    fontSize: 28,
    fontWeight: '700',
    marginBottom: 8,
  },
  subtitle: {
    fontSize: 16,
    marginBottom: 24,
  },
  section: {
    borderRadius: 16,
    padding: 20,
    marginBottom: 20,
    borderWidth: 1,
  },
  sectionTitle: {
    fontSize: 20,
    fontWeight: '700',
    marginBottom: 16,
  },
  input: {
    borderWidth: 2,
    borderRadius: 12,
    paddingHorizontal: 16,
    paddingVertical: 14,
    fontSize: 16,
    marginBottom: 12,
  },
  button: {
    borderRadius: 12,
    paddingVertical: 14,
    paddingHorizontal: 20,
    alignItems: 'center',
    marginBottom: 12,
  },
  buttonText: {
    fontSize: 16,
    fontWeight: '600',
  },
  tokenInfo: {
    marginTop: 12,
    padding: 12,
    borderRadius: 8,
    backgroundColor: '#F5F5F5',
  },
  tokenLabel: {
    fontSize: 12,
    marginBottom: 4,
  },
  tokenValue: {
    fontSize: 10,
    fontFamily: 'monospace',
  },
  results: {
    fontSize: 12,
    fontFamily: 'monospace',
  },
});

