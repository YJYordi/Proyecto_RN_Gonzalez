import React, { useState, useEffect, useCallback } from 'react';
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
import { useRoute, useNavigation, useFocusEffect } from '@react-navigation/native';
import { NativeStackNavigationProp } from '@react-navigation/native-stack';
import { Navbar } from '../components/Navbar';
import { Button } from '../components/Button';
import { HamburgerMenu } from '../components/HamburgerMenu';
import { useTheme } from '../hooks/ThemeContext';
import { useAuth } from '../auth/AuthContext';
import { useCourse } from '../hooks/useCourse';
import { DIContainer } from '../../di/container';
import { RootStackParamList } from '../navigation/types';

type NavigationProp = NativeStackNavigationProp<RootStackParamList>;
type RouteProp = {
  key: string;
  name: 'EditCourse';
  params: { courseId: string };
};

export const EditCourseScreen: React.FC = () => {
  const route = useRoute<RouteProp>();
  const navigation = useNavigation<NavigationProp>();
  const { courseId } = route.params;
  const { colors } = useTheme();
  const { userId } = useAuth();
  const container = DIContainer.getInstance();
  const [courseName, setCourseName] = useState('');
  const [courseDescription, setCourseDescription] = useState('');
  const [loading, setLoading] = useState(false);
  const [loadingCourse, setLoadingCourse] = useState(true);
  const [menuVisible, setMenuVisible] = useState(false);
  const [isTeacher, setIsTeacher] = useState<boolean>(false);
  const [checkingRole, setCheckingRole] = useState<boolean>(true);

  const { course, loading: courseLoading, error: courseError } = useCourse(
    container.getCourseByIdUseCase,
    courseId
  );

  // Verificar si el usuario es profesor
  useEffect(() => {
    const checkUserRole = async () => {
      if (!userId || !courseId) {
        setCheckingRole(false);
        return;
      }
      
      try {
        setCheckingRole(true);
        const memberships = await container.getCourseMembershipsByCourseIdUseCase.execute(courseId);
        const userMembership = memberships.find((m) => m.user_id === userId);
        
        if (userMembership) {
          const role = userMembership.role;
          setIsTeacher(role === 'profesor' || role === 'teacher');
          
          if (!(role === 'profesor' || role === 'teacher')) {
            Alert.alert('Acceso denegado', 'Solo los profesores pueden editar cursos.');
            if (navigation.canGoBack()) {
              navigation.goBack();
            } else {
              navigation.navigate('Home');
            }
          }
        } else {
          // Si no hay membresía, verificar si es el creador del curso
          if (course) {
            setIsTeacher(course.creator_id === userId);
            
            if (course.creator_id !== userId) {
              Alert.alert('Acceso denegado', 'Solo los profesores pueden editar cursos.');
              if (navigation.canGoBack()) {
                navigation.goBack();
              } else {
                navigation.navigate('Home');
              }
            }
          }
        }
      } catch (error) {
        console.error('Error checking user role:', error);
        Alert.alert('Error', 'No se pudo verificar el rol del usuario.');
        if (navigation.canGoBack()) {
          navigation.goBack();
        } else {
          navigation.navigate('Home');
        }
      } finally {
        setCheckingRole(false);
      }
    };

    if (courseId && userId && course) {
      checkUserRole();
    }
  }, [userId, courseId, course, container, navigation]);

  // Cargar datos del curso cuando esté disponible
  useEffect(() => {
    if (course) {
      setCourseName(course.name);
      setCourseDescription(course.description);
      setLoadingCourse(false);
    }
  }, [course]);

  // Recargar cuando se vuelve a la pantalla
  useFocusEffect(
    useCallback(() => {
      if (course) {
        setCourseName(course.name);
        setCourseDescription(course.description);
      }
    }, [course])
  );

  const handleUpdateCourse = async () => {
    if (!courseName.trim() || !courseDescription.trim()) {
      Alert.alert('Error', 'Por favor completa todos los campos');
      return;
    }

    if (!course) {
      Alert.alert('Error', 'No se pudo cargar la información del curso');
      return;
    }

    setLoading(true);
    try {
      const updatedCourse = await container.updateCourseUseCase.execute(courseId, {
        name: courseName.trim(),
        description: courseDescription.trim(),
      });

      Alert.alert(
        'Éxito',
        `El curso "${updatedCourse.name}" ha sido actualizado exitosamente`,
        [
          {
            text: 'OK',
            onPress: () => navigation.navigate('CourseManagement', { courseId }),
          },
        ]
      );
    } catch (error: any) {
      const errorMessage = error?.message || 'No se pudo actualizar el curso';
      Alert.alert('Error', errorMessage);
      console.error('Error updating course:', error);
    } finally {
      setLoading(false);
    }
  };

  // No mostrar la pantalla si no es profesor o si aún se está verificando
  if (checkingRole || courseLoading || loadingCourse || (courseId && !isTeacher)) {
    return (
      <View style={[styles.container, { backgroundColor: colors.background }]}>
        <Navbar />
        <View style={styles.loadingContainer}>
          <ActivityIndicator size="large" color={colors.primary} />
          <Text style={[styles.loadingText, { color: colors.textSecondary }]}>
            {checkingRole ? 'Verificando permisos...' : 'Cargando curso...'}
          </Text>
        </View>
      </View>
    );
  }

  if (courseError || !course) {
    return (
      <View style={[styles.container, { backgroundColor: colors.background }]}>
        <Navbar />
        <View style={styles.errorContainer}>
          <Text style={[styles.errorText, { color: colors.error }]}>
            {courseError || 'Curso no encontrado'}
          </Text>
          <TouchableOpacity
            style={[styles.backButton, { marginTop: 20 }]}
            onPress={() => navigation.navigate('CourseManagement', { courseId })}
          >
            <Text style={[styles.backText, { color: colors.primary }]}>
              ← Volver
            </Text>
          </TouchableOpacity>
        </View>
      </View>
    );
  }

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
          {/* Header with Back Button and Hamburger Menu */}
          <View
            style={[
              styles.headerRow,
              { backgroundColor: colors.surface, borderColor: colors.border },
            ]}
          >
            <TouchableOpacity
              style={styles.backButton}
              onPress={() => navigation.navigate('CourseManagement', { courseId })}
              activeOpacity={0.7}
            >
              <Text style={[styles.backText, { color: colors.primary }]}>
                ← Volver
              </Text>
            </TouchableOpacity>
            <TouchableOpacity
              style={[styles.hamburgerButton, { backgroundColor: colors.primary }]}
              onPress={() => setMenuVisible(true)}
              activeOpacity={0.7}
            >
              <Text style={styles.hamburgerIcon}>☰</Text>
            </TouchableOpacity>
          </View>

          {/* Form Section */}
          <View
            style={[
              styles.formSection,
              { backgroundColor: colors.surface, borderColor: colors.border },
            ]}
          >
            <View style={styles.formHeader}>
              <Text style={[styles.formTitle, { color: colors.text }]}>
                Editar Curso
              </Text>
              <Text style={[styles.formSubtitle, { color: colors.textSecondary }]}>
                Modifica la información del curso
              </Text>
            </View>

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
                />
              </View>

              <View style={styles.formActions}>
                <Button
                  title="Cancelar"
                  onPress={() => navigation.navigate('CourseManagement', { courseId })}
                  variant="secondary"
                  style={styles.cancelButton}
                  disabled={loading}
                />
                {loading ? (
                  <View style={[styles.submitButton, { flex: 1, justifyContent: 'center', alignItems: 'center' }]}>
                    <ActivityIndicator size="small" color={colors.onPrimary} />
                  </View>
                ) : (
                  <Button
                    title="Guardar Cambios"
                    onPress={handleUpdateCourse}
                    variant="primary"
                    disabled={loading}
                    style={styles.submitButton}
                  />
                )}
              </View>
            </View>
          </View>
        </View>
      </ScrollView>

      <HamburgerMenu
        visible={menuVisible}
        onClose={() => setMenuVisible(false)}
        onContentPress={() => {
          setMenuVisible(false);
          navigation.navigate('TeacherContent', { courseId });
        }}
        onActivitiesPress={() => {
          setMenuVisible(false);
          navigation.navigate('TeacherActivities', { courseId });
        }}
        onGroupsPress={() => {
          setMenuVisible(false);
          navigation.navigate('TeacherGroups', { courseId });
        }}
        onCategoriesPress={() => {
          setMenuVisible(false);
          navigation.navigate('TeacherCategories', { courseId });
        }}
        onGradesPress={() => {
          setMenuVisible(false);
          Alert.alert('Calificaciones', 'Funcionalidad pendiente');
        }}
        onStudentsPress={() => {
          setMenuVisible(false);
          navigation.navigate('TeacherStudents', { courseId });
        }}
        isTeacher={true}
      />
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
  headerRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    padding: 16,
    borderRadius: 12,
    borderWidth: 1,
    marginBottom: 20,
  },
  backButton: {
    flex: 1,
  },
  backText: {
    fontSize: 16,
    fontWeight: '500',
  },
  hamburgerButton: {
    width: 40,
    height: 40,
    borderRadius: 20,
    justifyContent: 'center',
    alignItems: 'center',
    marginLeft: 12,
  },
  hamburgerIcon: {
    fontSize: 20,
    color: '#FFFFFF',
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
  formTitle: {
    fontSize: 28,
    fontWeight: '700',
    marginBottom: 8,
  },
  formSubtitle: {
    fontSize: 16,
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
  loadingContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    padding: 20,
  },
  loadingText: {
    marginTop: 12,
    fontSize: 14,
  },
  errorContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    padding: 20,
  },
  errorText: {
    fontSize: 16,
    textAlign: 'center',
  },
});

