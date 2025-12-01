import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  TextInput,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  Alert,
  KeyboardAvoidingView,
  Platform,
  ActivityIndicator,
} from 'react-native';
import { useNavigation } from '@react-navigation/native';
import { NativeStackNavigationProp } from '@react-navigation/native-stack';
import { Navbar } from '../components/Navbar';
import { Button } from '../components/Button';
import { useTheme } from '../hooks/ThemeContext';
import { useAuth } from '../auth/AuthContext';
import { DIContainer } from '../../di/container';
import { RootStackParamList } from '../navigation/types';

type NavigationProp = NativeStackNavigationProp<RootStackParamList>;

export const CreateCourseScreen: React.FC = () => {
  const { colors } = useTheme();
  const navigation = useNavigation<NavigationProp>();
  const { isAuthenticated, userId } = useAuth();
  const container = DIContainer.getInstance();
  const [courseName, setCourseName] = useState('');
  const [courseDescription, setCourseDescription] = useState('');
  const [coursesCount, setCoursesCount] = useState(0);
  const [isLimitReached, setIsLimitReached] = useState(false);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    if (isAuthenticated && userId) {
      loadUserAndCoursesCount();
    }
  }, [isAuthenticated, userId]);

  const loadUserAndCoursesCount = async () => {
    if (!userId) return;
    
    try {
      const courses = await container.getCoursesByCreatorIdUseCase.execute(userId);
      setCoursesCount(courses.length);
      setIsLimitReached(courses.length >= 3);
    } catch (error) {
      console.error('Error loading courses count:', error);
      // Si falla, asumimos que no hay cursos
      setCoursesCount(0);
      setIsLimitReached(false);
    }
  };

  const handleCreateCourse = async () => {
    if (!isAuthenticated) {
      Alert.alert('Error', 'Debes iniciar sesión para crear un curso');
      return;
    }

    if (isLimitReached) {
      Alert.alert(
        'Límite alcanzado',
        'Has alcanzado el límite de 3 cursos. Elimina un curso existente para crear uno nuevo.'
      );
      return;
    }

    if (!courseName.trim() || !courseDescription.trim()) {
      Alert.alert('Error', 'Por favor completa todos los campos');
      return;
    }

    if (!userId) {
      Alert.alert('Error', 'No se pudo obtener el ID del usuario. Por favor, inicia sesión nuevamente.');
      return;
    }

    setLoading(true);
    try {
      console.log('🔍 CreateCourseScreen - userId que se usará como creator_id:', userId);
      console.log('🔍 CreateCourseScreen - Tipo de userId:', typeof userId);
      const course = await container.createCourseUseCase.execute({
        name: courseName.trim(),
        description: courseDescription.trim(),
        creator_id: userId,
      });
      console.log('✅ Curso creado con creator_id:', course.creator_id);

      Alert.alert('Éxito', `¡Curso "${course.name}" creado exitosamente!`);
      
      // Recargar el conteo de cursos
      await loadUserAndCoursesCount();
      
      // Navegar a MyCourses - la pantalla se refrescará automáticamente con useFocusEffect
      navigation.navigate('MyCourses');
    } catch (error: any) {
      const errorMessage = error?.message || error?.toString() || 'No se pudo crear el curso';
      Alert.alert('Error', errorMessage);
      console.error('Error creating course:', error);
      // Log detallado para debugging
      if (error?.response) {
        console.error('Response error:', error.response);
      }
      if (error?.stack) {
        console.error('Stack trace:', error.stack);
      }
    } finally {
      setLoading(false);
    }
  };

  const getBadgeStyle = () => {
    if (isLimitReached) {
      return { backgroundColor: colors.error };
    }
    if (coursesCount === 2) {
      return { backgroundColor: colors.warning };
    }
    return { backgroundColor: colors.primary };
  };

  return (
    <KeyboardAvoidingView
      style={[styles.container, { backgroundColor: colors.background }]}
      behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
    >
      <Navbar />

      <ScrollView
        style={styles.scrollView}
        keyboardShouldPersistTaps="handled"
      >
        <View style={styles.content}>
          {/* Back Button */}
          <TouchableOpacity
            style={styles.backButton}
            onPress={() => navigation.goBack()}
            activeOpacity={0.7}
          >
            <Text style={[styles.backText, { color: colors.primary }]}>← Volver</Text>
          </TouchableOpacity>

          {/* Form Section */}
          <View
            style={[
              styles.formSection,
              { backgroundColor: colors.surface, borderColor: colors.border },
            ]}
          >
            <View style={styles.formHeader}>
              <View style={styles.headerTop}>
                <Text style={[styles.formTitle, { color: colors.text }]}>
                  Crear Nuevo Curso
                </Text>
                <View style={[styles.courseLimitBadge, getBadgeStyle()]}>
                  <Text style={styles.badgeText}>
                    {coursesCount}/3 cursos
                  </Text>
                </View>
              </View>
              <Text style={[styles.formSubtitle, { color: colors.textSecondary }]}>
                Completa la información para crear tu curso
              </Text>
            </View>

            {isLimitReached && (
              <View
                style={[
                  styles.limitAlert,
                  {
                    backgroundColor: colors.warning + '20',
                    borderColor: colors.warning,
                  },
                ]}
              >
                <Text style={styles.alertIcon}>⚠️</Text>
                <View style={styles.alertContent}>
                  <Text style={[styles.alertTitle, { color: colors.text }]}>
                    Has alcanzado el límite de cursos
                  </Text>
                  <Text style={[styles.alertText, { color: colors.textSecondary }]}>
                    Puedes crear hasta 3 cursos. Elimina un curso existente para crear uno
                    nuevo.
                  </Text>
                </View>
              </View>
            )}

            <View style={styles.form}>
              <View style={styles.formGroup}>
                <Text style={[styles.label, { color: colors.text }]}>
                  Nombre del curso *
                </Text>
                <TextInput
                  style={[
                    styles.input,
                    {
                      backgroundColor: colors.inputBackground,
                      borderColor: colors.inputBorder,
                      color: colors.text,
                    },
                  ]}
                  placeholder="Ej: Introducción a React Native"
                  placeholderTextColor={colors.textSecondary}
                  value={courseName}
                  onChangeText={setCourseName}
                  editable={!isLimitReached}
                />
              </View>

              <View style={styles.formGroup}>
                <Text style={[styles.label, { color: colors.text }]}>Descripción *</Text>
                <TextInput
                  style={[
                    styles.textArea,
                    {
                      backgroundColor: colors.inputBackground,
                      borderColor: colors.inputBorder,
                      color: colors.text,
                    },
                  ]}
                  placeholder="Describe el contenido y objetivos del curso..."
                  placeholderTextColor={colors.textSecondary}
                  value={courseDescription}
                  onChangeText={setCourseDescription}
                  multiline
                  numberOfLines={6}
                  textAlignVertical="top"
                  editable={!isLimitReached}
                />
              </View>

              <View style={styles.formActions}>
                <Button
                  title="Cancelar"
                  onPress={() => navigation.goBack()}
                  variant="secondary"
                  style={styles.cancelButton}
                />
                {loading ? (
                  <View style={[styles.submitButton, { flex: 1, justifyContent: 'center', alignItems: 'center' }]}>
                    <ActivityIndicator size="small" color={colors.onPrimary} />
                  </View>
                ) : (
                  <Button
                    title={isLimitReached ? 'Límite alcanzado' : 'Crear Curso'}
                    onPress={handleCreateCourse}
                    variant="primary"
                    disabled={isLimitReached || loading}
                    style={styles.submitButton}
                  />
                )}
              </View>
            </View>
          </View>
        </View>
      </ScrollView>
    </KeyboardAvoidingView>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  scrollView: {
    flex: 1,
  },
  content: {
    padding: 20,
  },
  backButton: {
    marginBottom: 20,
  },
  backText: {
    fontSize: 16,
    fontWeight: '500',
  },
  formSection: {
    borderRadius: 16,
    padding: 24,
    borderWidth: 1,
  },
  formHeader: {
    marginBottom: 32,
    paddingBottom: 24,
    borderBottomWidth: 2,
    borderBottomColor: '#F0F0F0',
  },
  headerTop: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 8,
  },
  formTitle: {
    fontSize: 28,
    fontWeight: '700',
  },
  courseLimitBadge: {
    paddingHorizontal: 16,
    paddingVertical: 8,
    borderRadius: 20,
  },
  badgeText: {
    color: '#FFFFFF',
    fontSize: 14,
    fontWeight: '600',
  },
  formSubtitle: {
    fontSize: 16,
  },
  limitAlert: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    gap: 16,
    padding: 20,
    borderRadius: 12,
    borderWidth: 2,
    marginBottom: 24,
  },
  alertIcon: {
    fontSize: 24,
  },
  alertContent: {
    flex: 1,
  },
  alertTitle: {
    fontSize: 16,
    fontWeight: '700',
    marginBottom: 4,
  },
  alertText: {
    fontSize: 14,
  },
  form: {
    opacity: 1,
  },
  formGroup: {
    marginBottom: 24,
  },
  label: {
    fontSize: 14,
    fontWeight: '600',
    marginBottom: 8,
  },
  input: {
    borderWidth: 2,
    borderRadius: 12,
    paddingHorizontal: 16,
    paddingVertical: 14,
    fontSize: 16,
  },
  textArea: {
    borderWidth: 2,
    borderRadius: 12,
    paddingHorizontal: 16,
    paddingVertical: 14,
    fontSize: 16,
    minHeight: 120,
  },
  formActions: {
    flexDirection: 'row',
    gap: 12,
    marginTop: 32,
    paddingTop: 24,
    borderTopWidth: 2,
    borderTopColor: '#F0F0F0',
  },
  cancelButton: {
    flex: 1,
  },
  submitButton: {
    flex: 1,
  },
});

