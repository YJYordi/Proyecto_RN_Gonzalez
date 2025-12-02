import React, { useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  ActivityIndicator,
  Alert,
} from 'react-native';
import * as Clipboard from 'expo-clipboard';
import { useRoute, useNavigation } from '@react-navigation/native';
import { NativeStackNavigationProp } from '@react-navigation/native-stack';
import { Navbar } from '../components/Navbar';
import { HamburgerMenu } from '../components/HamburgerMenu';
import { useTheme } from '../hooks/ThemeContext';
import { useCourse } from '../hooks/useCourse';
import { useUser } from '../hooks/useUser';
import { DIContainer } from '../../di/container';
import { RootStackParamList } from '../navigation/types';

type NavigationProp = NativeStackNavigationProp<RootStackParamList>;
type RouteProp = {
  key: string;
  name: 'CourseManagement';
  params: { courseId: string };
};

export const CourseManagementScreen: React.FC = () => {
  const route = useRoute<RouteProp>();
  const navigation = useNavigation<NavigationProp>();
  const { courseId } = route.params;
  const { colors } = useTheme();
  const [menuVisible, setMenuVisible] = useState(false);
  const [deleting, setDeleting] = useState(false);
  const container = DIContainer.getInstance();
  const { course, loading, error } = useCourse(container.getCourseByIdUseCase, courseId);
  // Obtener información del creador
  const { user: creator, loading: creatorLoading } = useUser(
    container.getUserByAuthIdUseCase,
    course?.creator_id || null
  );

  const formatDate = (dateString: string) => {
    const date = new Date(dateString);
    return date.toLocaleDateString('es-ES', {
      year: 'numeric',
      month: 'long',
      day: 'numeric',
    });
  };

  const handleCopyCode = async () => {
    if (!course) return;
    
    try {
      await Clipboard.setStringAsync(course._id);
      Alert.alert('¡Copiado!', 'El código del curso se ha copiado al portapapeles');
    } catch (error) {
      Alert.alert('Error', 'No se pudo copiar el código');
    }
  };

  const handleDeleteCourse = () => {
    if (!course) return;

    Alert.alert(
      'Eliminar curso',
      `¿Estás seguro de que deseas eliminar el curso "${course.name}"? Esta acción no se puede deshacer.`,
      [
        {
          text: 'Cancelar',
          style: 'cancel',
        },
        {
          text: 'Eliminar',
          style: 'destructive',
          onPress: async () => {
            setDeleting(true);
            try {
              const success = await container.deleteCourseUseCase.execute(courseId);
              if (success) {
                Alert.alert(
                  'Éxito',
                  'El curso ha sido eliminado exitosamente',
                  [
                    {
                      text: 'OK',
                      onPress: () => navigation.navigate('MyCourses'),
                    },
                  ]
                );
              } else {
                throw new Error('No se pudo eliminar el curso');
              }
            } catch (error: any) {
              const errorMessage = error?.message || 'No se pudo eliminar el curso';
              Alert.alert('Error', errorMessage);
            } finally {
              setDeleting(false);
            }
          },
        },
      ]
    );
  };

  if (loading) {
    return (
      <View style={[styles.container, { backgroundColor: colors.background }]}>
        <Navbar />
        <View style={styles.loadingContainer}>
          <ActivityIndicator size="large" color={colors.primary} />
          <Text style={[styles.loadingText, { color: colors.textSecondary }]}>
            Cargando curso...
          </Text>
        </View>
      </View>
    );
  }

  if (error || !course) {
    return (
      <View style={[styles.container, { backgroundColor: colors.background }]}>
        <Navbar />
        <View style={styles.errorContainer}>
          <Text style={[styles.errorText, { color: colors.error }]}>
            {error || 'Curso no encontrado'}
          </Text>
          <TouchableOpacity
            style={[styles.backButton, { marginTop: 20 }]}
            onPress={() => navigation.navigate('MyCourses')}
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
    <View style={[styles.container, { backgroundColor: colors.background }]}>
      <Navbar />

      <ScrollView style={styles.scrollView}>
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
              onPress={() => navigation.navigate('MyCourses')}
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

          {/* Course Header */}
          <View
            style={[
              styles.courseHeader,
              { backgroundColor: colors.surface, borderColor: colors.border },
            ]}
          >
            <Text style={[styles.courseTitle, { color: colors.text }]}>
              {course.name}
            </Text>
            <View style={styles.courseMeta}>
              <View style={styles.metaItem}>
                <Text style={styles.metaIcon}>👤</Text>
                <Text style={[styles.metaText, { color: colors.textSecondary }]}>
                  Creador: <Text style={{ fontWeight: '600' }}>
                    {creatorLoading ? 'Cargando...' : (creator?.name || 'No disponible')}
                  </Text>
                </Text>
              </View>
              <View style={styles.metaItem}>
                <Text style={styles.metaIcon}>📅</Text>
                <Text style={[styles.metaText, { color: colors.textSecondary }]}>
                  {formatDate(course.created_at.toISOString())}
                </Text>
              </View>
              <View style={styles.metaItem}>
                <Text style={styles.metaIcon}>🔑</Text>
                <Text style={[styles.metaText, { color: colors.textSecondary }]}>
                  Código: <Text style={{ fontWeight: '600', fontFamily: 'monospace' }}>{course._id}</Text>
                </Text>
              </View>
            </View>
          </View>

          {/* Management Options */}
          <View
            style={[
              styles.section,
              { backgroundColor: colors.surface, borderColor: colors.border },
            ]}
          >
            <Text style={[styles.sectionTitle, { color: colors.text }]}>
              Gestión del curso
            </Text>
            <View style={styles.managementGrid}>
              <TouchableOpacity
                style={[
                  styles.managementCard,
                  { backgroundColor: colors.card, borderColor: colors.border },
                ]}
                onPress={() => navigation.navigate('TeacherCategories', { courseId })}
                activeOpacity={0.7}
              >
                <Text style={styles.managementIcon}>📁</Text>
                <Text style={[styles.managementTitle, { color: colors.text }]}>
                  Categorías
                </Text>
                <Text
                  style={[styles.managementDescription, { color: colors.textSecondary }]}
                >
                  Gestionar categorías, grupos y actividades
                </Text>
              </TouchableOpacity>

              <TouchableOpacity
                style={[
                  styles.managementCard,
                  { backgroundColor: colors.card, borderColor: colors.border },
                ]}
                onPress={() => navigation.navigate('TeacherStudents', { courseId })}
                activeOpacity={0.7}
              >
                <Text style={styles.managementIcon}>👨‍🎓</Text>
                <Text style={[styles.managementTitle, { color: colors.text }]}>
                  Estudiantes
                </Text>
                <Text
                  style={[styles.managementDescription, { color: colors.textSecondary }]}
                >
                  Ver y gestionar estudiantes inscritos
                </Text>
              </TouchableOpacity>

              <TouchableOpacity
                style={[
                  styles.managementCard,
                  { backgroundColor: colors.card, borderColor: colors.border },
                ]}
                onPress={() => navigation.navigate('TeacherActivities', { courseId })}
                activeOpacity={0.7}
              >
                <Text style={styles.managementIcon}>📝</Text>
                <Text style={[styles.managementTitle, { color: colors.text }]}>
                  Actividades
                </Text>
                <Text
                  style={[styles.managementDescription, { color: colors.textSecondary }]}
                >
                  Crear y editar actividades del curso
                </Text>
              </TouchableOpacity>

              <TouchableOpacity
                style={[
                  styles.managementCard,
                  { backgroundColor: colors.card, borderColor: colors.border },
                ]}
                onPress={() => navigation.navigate('EditCourse', { courseId })}
                activeOpacity={0.7}
              >
                <Text style={styles.managementIcon}>✏️</Text>
                <Text style={[styles.managementTitle, { color: colors.text }]}>
                  Editar curso
                </Text>
                <Text
                  style={[styles.managementDescription, { color: colors.textSecondary }]}
                >
                  Modificar información del curso
                </Text>
              </TouchableOpacity>
            </View>
          </View>

          {/* Course Description */}
          <View
            style={[
              styles.section,
              { backgroundColor: colors.surface, borderColor: colors.border },
            ]}
          >
            <Text style={[styles.sectionTitle, { color: colors.text }]}>
              Información del curso
            </Text>
            <View style={styles.codeContainer}>
              <View style={styles.codeHeader}>
                <Text style={styles.codeIcon}>🔑</Text>
                <Text style={[styles.codeLabel, { color: colors.text }]}>
                  Código de invitación:
                </Text>
              </View>
              <View style={styles.codeRow}>
                <View style={[styles.codeBox, { backgroundColor: colors.background, borderColor: colors.border }]}>
                  <Text style={[styles.codeText, { color: colors.text }]} selectable>
                    {course._id}
                  </Text>
                </View>
                <TouchableOpacity
                  style={[styles.copyButton, { backgroundColor: colors.primary }]}
                  onPress={handleCopyCode}
                  activeOpacity={0.7}
                >
                  <Text style={styles.copyIcon}>📋</Text>
                  <Text style={[styles.copyButtonText, { color: colors.onPrimary }]}>
                    Copiar
                  </Text>
                </TouchableOpacity>
              </View>
              <Text style={[styles.codeHint, { color: colors.textSecondary }]}>
                Comparte este código para que los estudiantes se unan al curso
              </Text>
            </View>
            <Text style={[styles.description, { color: colors.textSecondary, marginTop: 16 }]}>
              {course.description}
            </Text>
          </View>

          {/* Delete Course Section */}
          <View
            style={[
              styles.deleteSection,
              { backgroundColor: colors.surface, borderColor: colors.error },
            ]}
          >
            <Text style={[styles.deleteSectionTitle, { color: colors.error }]}>
              Zona de peligro
            </Text>
            <Text style={[styles.deleteSectionDescription, { color: colors.textSecondary }]}>
              Eliminar este curso es una acción permanente. Se eliminarán todos los datos asociados, incluyendo categorías, grupos, actividades y estudiantes inscritos.
            </Text>
            <TouchableOpacity
              style={[
                styles.deleteButton,
                { 
                  backgroundColor: colors.error,
                  opacity: deleting ? 0.6 : 1,
                },
              ]}
              onPress={handleDeleteCourse}
              disabled={deleting}
              activeOpacity={0.8}
            >
              {deleting ? (
                <ActivityIndicator size="small" color="#FFFFFF" />
              ) : (
                <>
                  <Text style={styles.deleteIcon}>🗑️</Text>
                  <Text style={styles.deleteButtonText}>
                    Eliminar curso
                  </Text>
                </>
              )}
            </TouchableOpacity>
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
    </View>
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
  courseHeader: {
    borderRadius: 16,
    padding: 24,
    marginBottom: 20,
    borderWidth: 1,
  },
  courseTitle: {
    fontSize: 28,
    fontWeight: '700',
    marginBottom: 16,
  },
  courseMeta: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 16,
  },
  metaItem: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
  },
  metaIcon: {
    fontSize: 16,
  },
  metaText: {
    fontSize: 14,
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
  section: {
    borderRadius: 16,
    padding: 24,
    marginBottom: 20,
    borderWidth: 1,
  },
  sectionTitle: {
    fontSize: 20,
    fontWeight: '700',
    marginBottom: 16,
  },
  managementGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 12,
  },
  managementCard: {
    flex: 1,
    minWidth: '45%',
    borderRadius: 12,
    padding: 16,
    alignItems: 'center',
    borderWidth: 1,
  },
  managementIcon: {
    fontSize: 32,
    marginBottom: 8,
  },
  managementTitle: {
    fontSize: 16,
    fontWeight: '600',
    marginBottom: 4,
    textAlign: 'center',
  },
  managementDescription: {
    fontSize: 12,
    textAlign: 'center',
  },
  description: {
    fontSize: 16,
    lineHeight: 24,
  },
  codeContainer: {
    marginBottom: 16,
  },
  codeHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    marginBottom: 8,
  },
  codeIcon: {
    fontSize: 18,
  },
  codeLabel: {
    fontSize: 16,
    fontWeight: '600',
  },
  codeRow: {
    flexDirection: 'row',
    gap: 12,
    marginBottom: 8,
    alignItems: 'stretch',
  },
  codeBox: {
    flex: 1,
    padding: 16,
    borderRadius: 12,
    borderWidth: 1,
    justifyContent: 'center',
  },
  codeText: {
    fontSize: 14,
    fontFamily: 'monospace',
    fontWeight: '600',
  },
  copyButton: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: 20,
    paddingVertical: 16,
    borderRadius: 12,
    gap: 8,
    minWidth: 100,
  },
  copyIcon: {
    fontSize: 18,
  },
  copyButtonText: {
    fontSize: 14,
    fontWeight: '600',
  },
  codeHint: {
    fontSize: 12,
    fontStyle: 'italic',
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
  deleteSection: {
    borderRadius: 16,
    padding: 24,
    marginBottom: 20,
    borderWidth: 2,
  },
  deleteSectionTitle: {
    fontSize: 20,
    fontWeight: '700',
    marginBottom: 12,
  },
  deleteSectionDescription: {
    fontSize: 14,
    lineHeight: 20,
    marginBottom: 20,
  },
  deleteButton: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 16,
    paddingHorizontal: 24,
    borderRadius: 12,
    gap: 8,
  },
  deleteIcon: {
    fontSize: 18,
  },
  deleteButtonText: {
    color: '#FFFFFF',
    fontSize: 16,
    fontWeight: '600',
  },
});

