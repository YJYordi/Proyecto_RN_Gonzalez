import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  ActivityIndicator,
  Alert,
} from 'react-native';
import { useRoute, useNavigation } from '@react-navigation/native';
import { NativeStackNavigationProp } from '@react-navigation/native-stack';
import { Navbar } from '../components/Navbar';
import { HamburgerMenu } from '../components/HamburgerMenu';
import { useTheme } from '../hooks/ThemeContext';
import { useAuth } from '../auth/AuthContext';
import { useCourse } from '../hooks/useCourse';
import { DIContainer } from '../../di/container';
import { RootStackParamList } from '../navigation/types';

type NavigationProp = NativeStackNavigationProp<RootStackParamList>;
type RouteProp = {
  key: string;
  name: 'CourseContent';
  params: { courseId: string };
};

// Mock content data - TODO: Reemplazar con hook de contenido cuando esté disponible
const mockContent = {
  '1': [
    {
      _id: 'content_001',
      title: 'Guía de Instalación',
      description: 'Documento con los pasos detallados para instalar React Native',
      type: 'document',
      created_at: '2024-01-16T10:00:00Z',
    },
    {
      _id: 'content_002',
      title: 'Video Introductorio',
      description: 'Video explicativo sobre los conceptos básicos',
      type: 'video',
      url: 'https://example.com/video',
      created_at: '2024-01-17T14:00:00Z',
    },
  ],
};

const getContentIcon = (type: string) => {
  const icons: { [key: string]: string } = {
    document: '📄',
    video: '🎥',
    link: '🔗',
    text: '📝',
  };
  return icons[type] || '📎';
};

export const CourseContentScreen: React.FC = () => {
  const route = useRoute<RouteProp>();
  const navigation = useNavigation<NavigationProp>();
  const { courseId } = route.params;
  const { colors } = useTheme();
  const { userId } = useAuth();
  const container = DIContainer.getInstance();
  const { course, loading: courseLoading, error: courseError } = useCourse(
    container.getCourseByIdUseCase,
    courseId
  );
  const [menuVisible, setMenuVisible] = useState(false);
  const [content, setContent] = useState<any[]>([]);
  const [isTeacher, setIsTeacher] = useState<boolean>(false);
  const [userMembershipId, setUserMembershipId] = useState<string | null>(null);
  const [unsubscribing, setUnsubscribing] = useState(false);

  useEffect(() => {
    // TODO: Reemplazar con hook de contenido cuando esté disponible
    const courseContent = mockContent[courseId as keyof typeof mockContent] || [];
    setContent(courseContent);
  }, [courseId]);

  // Verificar si el usuario es profesor
  useEffect(() => {
    const checkUserRole = async () => {
      if (!userId || !courseId) return;
      
      try {
        const memberships = await container.getCourseMembershipsByCourseIdUseCase.execute(courseId);
        const userMembership = memberships.find((m) => m.user_id === userId);
        
        if (userMembership) {
          const role = userMembership.role;
          setIsTeacher(role === 'profesor' || role === 'teacher');
          setUserMembershipId(userMembership._id);
        } else {
          // Si no hay membresía, verificar si es el creador del curso
          const course = await container.getCourseByIdUseCase.execute(courseId);
          setIsTeacher(course?.creator_id === userId);
          setUserMembershipId(null);
        }
      } catch (error) {
        console.error('Error checking user role:', error);
        setIsTeacher(false);
        setUserMembershipId(null);
      }
    };

    if (courseId && userId) {
      checkUserRole();
    }
  }, [userId, courseId, container]);

  const handleUnsubscribe = () => {
    if (!course || !userMembershipId) return;

    Alert.alert(
      'Desinscribirse del curso',
      `¿Estás seguro de que deseas desinscribirte del curso "${course.name}"? Podrás volver a inscribirte más tarde usando el código del curso.`,
      [
        {
          text: 'Cancelar',
          style: 'cancel',
        },
        {
          text: 'Desinscribirse',
          style: 'destructive',
          onPress: async () => {
            setUnsubscribing(true);
            try {
              const success = await container.deleteCourseMembershipUseCase.execute(userMembershipId);
              if (success) {
                Alert.alert(
                  'Éxito',
                  'Te has desinscrito del curso exitosamente',
                  [
                    {
                      text: 'OK',
                      onPress: () => navigation.navigate('MyCourses'),
                    },
                  ]
                );
              } else {
                throw new Error('No se pudo desinscribir del curso');
              }
            } catch (error: any) {
              const errorMessage = error?.message || 'No se pudo desinscribir del curso';
              Alert.alert('Error', errorMessage);
            } finally {
              setUnsubscribing(false);
            }
          },
        },
      ]
    );
  };

  const formatDate = (dateString: string | Date) => {
    const date = dateString instanceof Date ? dateString : new Date(dateString);
    return date.toLocaleDateString('es-ES', {
      year: 'numeric',
      month: 'long',
      day: 'numeric',
    });
  };

  if (courseLoading) {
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

  if (courseError || !course) {
    return (
      <View style={[styles.container, { backgroundColor: colors.background }]}>
        <Navbar />
        <View style={styles.errorContainer}>
          <Text style={[styles.errorText, { color: colors.error }]}>
            {courseError || 'Curso no encontrado'}
          </Text>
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
                <Text style={styles.metaIcon}>📅</Text>
                <Text style={[styles.metaText, { color: colors.textSecondary }]}>
                  {formatDate(course.created_at)}
                </Text>
              </View>
            </View>
          </View>

          {/* Course Content */}
          <View
            style={[
              styles.section,
              { backgroundColor: colors.surface, borderColor: colors.border },
            ]}
          >
            <Text style={[styles.sectionTitle, { color: colors.text }]}>
              Contenido General del Curso
            </Text>
            <TouchableOpacity
              style={[styles.contentButton, { borderColor: colors.border }]}
              onPress={() => navigation.navigate('StudentContent', { courseId })}
              activeOpacity={0.7}
            >
              <Text style={[styles.contentButtonText, { color: colors.primary }]}>
                Ver todo el contenido →
              </Text>
            </TouchableOpacity>
          </View>

          {/* Course Description */}
          <View
            style={[
              styles.section,
              { backgroundColor: colors.surface, borderColor: colors.border },
            ]}
          >
            <Text style={[styles.sectionTitle, { color: colors.text }]}>Descripción</Text>
            <Text style={[styles.description, { color: colors.textSecondary }]}>
              {course.description}
            </Text>
          </View>

          {/* Unsubscribe Section (only for students) */}
          {!isTeacher && userMembershipId && (
            <View
              style={[
                styles.unsubscribeSection,
                { backgroundColor: colors.surface, borderColor: colors.error },
              ]}
            >
              <Text style={[styles.unsubscribeSectionTitle, { color: colors.error }]}>
                Zona de peligro
              </Text>
              <Text style={[styles.unsubscribeSectionDescription, { color: colors.textSecondary }]}>
                Desinscribirse de este curso te removerá de todas las categorías, grupos y actividades asociadas. Podrás volver a inscribirte más tarde usando el código del curso.
              </Text>
              <TouchableOpacity
                style={[
                  styles.unsubscribeButton,
                  { 
                    backgroundColor: colors.error,
                    opacity: unsubscribing ? 0.6 : 1,
                  },
                ]}
                onPress={handleUnsubscribe}
                disabled={unsubscribing}
                activeOpacity={0.8}
              >
                {unsubscribing ? (
                  <ActivityIndicator size="small" color="#FFFFFF" />
                ) : (
                  <>
                    <Text style={styles.unsubscribeIcon}>🚪</Text>
                    <Text style={styles.unsubscribeButtonText}>
                      Desinscribirse del curso
                    </Text>
                  </>
                )}
              </TouchableOpacity>
            </View>
          )}
        </View>
      </ScrollView>

      <HamburgerMenu
        visible={menuVisible}
        onClose={() => setMenuVisible(false)}
        onContentPress={() => {
          setMenuVisible(false);
          if (isTeacher) {
            navigation.navigate('TeacherContent', { courseId });
          } else {
            navigation.navigate('StudentContent', { courseId });
          }
        }}
        onActivitiesPress={() => {
          setMenuVisible(false);
          if (isTeacher) {
            navigation.navigate('TeacherActivities', { courseId });
          } else {
            navigation.navigate('StudentActivities', { courseId });
          }
        }}
        onGroupsPress={() => {
          setMenuVisible(false);
          if (isTeacher) {
            navigation.navigate('TeacherGroups', { courseId });
          } else {
            navigation.navigate('ViewGroups', { courseId });
          }
        }}
        onCategoriesPress={() => {
          setMenuVisible(false);
          if (isTeacher) {
            navigation.navigate('TeacherCategories', { courseId });
          } else {
            navigation.navigate('StudentCategories', { courseId });
          }
        }}
        onGradesPress={() => {
          setMenuVisible(false);
          if (isTeacher) {
            // TODO: Implementar pantalla de calificaciones para profesores
          } else {
            navigation.navigate('StudentGrades', { courseId });
          }
        }}
        onStudentsPress={() => {
          setMenuVisible(false);
          if (isTeacher) {
            navigation.navigate('TeacherStudents', { courseId });
          }
        }}
        onClassmatesPress={() => {
          setMenuVisible(false);
          if (!isTeacher) {
            navigation.navigate('Classmates', { courseId });
          }
        }}
        isTeacher={isTeacher}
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
  contentList: {
    gap: 16,
  },
  contentCard: {
    flexDirection: 'row',
    borderRadius: 12,
    padding: 16,
    borderWidth: 1,
    gap: 16,
  },
  contentIcon: {
    width: 60,
    height: 60,
    alignItems: 'center',
    justifyContent: 'center',
  },
  contentIconText: {
    fontSize: 32,
  },
  contentDetails: {
    flex: 1,
  },
  contentTitle: {
    fontSize: 18,
    fontWeight: '600',
    marginBottom: 8,
  },
  contentDescription: {
    fontSize: 14,
    marginBottom: 8,
    lineHeight: 20,
  },
  contentMeta: {
    flexDirection: 'row',
    gap: 12,
    marginBottom: 8,
  },
  contentType: {
    fontSize: 12,
    textTransform: 'capitalize',
  },
  contentDate: {
    fontSize: 12,
  },
  viewButton: {
    marginTop: 8,
  },
  viewButtonText: {
    fontSize: 14,
    fontWeight: '600',
  },
  contentButton: {
    borderRadius: 12,
    padding: 16,
    borderWidth: 1,
    alignItems: 'center',
    marginTop: 12,
  },
  contentButtonText: {
    fontSize: 16,
    fontWeight: '600',
  },
  loadingContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    padding: 40,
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
    fontSize: 14,
    textAlign: 'center',
  },
  emptyState: {
    borderRadius: 12,
    padding: 32,
    alignItems: 'center',
    borderWidth: 2,
    borderStyle: 'dashed',
  },
  emptyText: {
    fontSize: 16,
    textAlign: 'center',
  },
  description: {
    fontSize: 16,
    lineHeight: 24,
  },
  unsubscribeSection: {
    borderRadius: 16,
    padding: 24,
    marginBottom: 20,
    borderWidth: 2,
  },
  unsubscribeSectionTitle: {
    fontSize: 20,
    fontWeight: '700',
    marginBottom: 12,
  },
  unsubscribeSectionDescription: {
    fontSize: 14,
    lineHeight: 20,
    marginBottom: 20,
  },
  unsubscribeButton: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 16,
    paddingHorizontal: 24,
    borderRadius: 12,
    gap: 8,
  },
  unsubscribeIcon: {
    fontSize: 18,
  },
  unsubscribeButtonText: {
    color: '#FFFFFF',
    fontSize: 16,
    fontWeight: '600',
  },
});

