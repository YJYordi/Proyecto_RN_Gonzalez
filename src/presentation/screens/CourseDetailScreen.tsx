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
import { useRoute, useNavigation, useFocusEffect } from '@react-navigation/native';
import { NativeStackNavigationProp } from '@react-navigation/native-stack';
import { Navbar } from '../components/Navbar';
import { Button } from '../components/Button';
import { useTheme } from '../hooks/ThemeContext';
import { useCourse } from '../hooks/useCourse';
import { useUser } from '../hooks/useUser';
import { useAuth } from '../auth/AuthContext';
import { DIContainer } from '../../di/container';
import { RootStackParamList } from '../navigation/types';

type NavigationProp = NativeStackNavigationProp<RootStackParamList>;
type RouteProp = {
  key: string;
  name: 'CourseDetail';
  params: { courseId: string };
};

export const CourseDetailScreen: React.FC = () => {
  const route = useRoute<RouteProp>();
  const navigation = useNavigation<NavigationProp>();
  const { courseId } = route.params;
  const { colors } = useTheme();
  const { userId, isAuthenticated } = useAuth();
  const container = DIContainer.getInstance();
  const { course, loading: courseLoading, error: courseError } = useCourse(
    container.getCourseByIdUseCase,
    courseId
  );
  // course.creator_id ahora es el auth_id del usuario
  const { user: creator, loading: creatorLoading } = useUser(
    container.getUserByAuthIdUseCase,
    course?.creator_id || null
  );
  const [isEnrolled, setIsEnrolled] = useState(false);
  const [isEnrolling, setIsEnrolling] = useState(false);
  const [checkingEnrollment, setCheckingEnrollment] = useState(true);
  const [userMembershipId, setUserMembershipId] = useState<string | null>(null);
  const [isTeacher, setIsTeacher] = useState<boolean>(false);
  const [unsubscribing, setUnsubscribing] = useState(false);

  // Función para verificar si el usuario está inscrito
  const checkEnrollment = React.useCallback(async () => {
    if (!isAuthenticated || !userId || !courseId) {
      setCheckingEnrollment(false);
      return;
    }

    try {
      setCheckingEnrollment(true);
      const memberships = await container.getCourseMembershipsByCourseIdUseCase.execute(courseId);
      const userMembership = memberships.find((m) => m.user_id === userId);
      setIsEnrolled(!!userMembership);
      if (userMembership) {
        setUserMembershipId(userMembership._id);
        // Verificar si es profesor
        const role = userMembership.role;
        setIsTeacher(role === 'profesor' || role === 'teacher');
      } else {
        setUserMembershipId(null);
        // Si no hay membresía, verificar si es el creador del curso
        if (course) {
          setIsTeacher(course.creator_id === userId);
        }
      }
    } catch (error) {
      console.error('Error checking enrollment:', error);
      setIsEnrolled(false);
      setUserMembershipId(null);
    } finally {
      setCheckingEnrollment(false);
    }
  }, [courseId, userId, isAuthenticated, container]);

  // Verificar inscripción cuando se carga el curso o se enfoca la pantalla
  useEffect(() => {
    if (course) {
      checkEnrollment();
    }
  }, [course, checkEnrollment]);

  // Recargar verificación cuando se enfoca la pantalla
  useFocusEffect(
    React.useCallback(() => {
      if (course) {
        checkEnrollment();
      }
    }, [course, checkEnrollment])
  );

  const formatDate = (date: Date | string) => {
    const dateObj = date instanceof Date ? date : new Date(date);
    return dateObj.toLocaleDateString('es-ES', {
      year: 'numeric',
      month: 'long',
      day: 'numeric',
    });
  };

  const handleEnroll = async () => {
    if (!isAuthenticated || !userId) {
      Alert.alert('Error', 'Debes iniciar sesión para inscribirte en un curso');
      return;
    }

    if (!courseId) {
      Alert.alert('Error', 'No se pudo obtener la información del curso');
      return;
    }

    setIsEnrolling(true);
    try {
      await container.enrollInCourseUseCase.execute(courseId, userId);
      setIsEnrolled(true);
      Alert.alert(
        '¡Éxito!', 
        'Te has inscrito exitosamente en el curso',
        [
          {
            text: 'Ver mis cursos',
            onPress: () => {
              navigation.navigate('MyCourses');
            },
          },
          {
            text: 'Continuar',
            style: 'cancel',
          },
        ]
      );
    } catch (error) {
      const errorMessage = error instanceof Error ? error.message : 'No se pudo inscribir en el curso';
      Alert.alert('Error', errorMessage);
    } finally {
      setIsEnrolling(false);
    }
  };

  const handleGoToCourse = () => {
    if (course?.creator_id === userId || isTeacher) {
      // Si es el creador o profesor, ir a gestión del curso
      navigation.navigate('CourseManagement', { courseId });
    } else {
      // Si es estudiante, ir a contenido del curso
      navigation.navigate('CourseContent', { courseId });
    }
  };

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

  if (!course) {
    return (
      <View style={[styles.container, { backgroundColor: colors.background }]}>
        <Text style={{ color: colors.text }}>Curso no encontrado</Text>
      </View>
    );
  }

  return (
    <View style={[styles.container, { backgroundColor: colors.background }]}>
      <Navbar />

      <ScrollView style={styles.scrollView}>
        <View style={styles.content}>
          {/* Back Button */}
          <TouchableOpacity
            style={styles.backButton}
            onPress={() => navigation.goBack()}
            activeOpacity={0.7}
          >
            <Text style={[styles.backText, { color: colors.primary }]}>
              ← Volver
            </Text>
          </TouchableOpacity>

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
                  Creador: <Text style={{ fontWeight: '600' }}>{creator?.name}</Text>
                </Text>
              </View>
              <View style={styles.metaItem}>
                <Text style={styles.metaIcon}>📅</Text>
                <Text style={[styles.metaText, { color: colors.textSecondary }]}>
                  {formatDate(course.created_at instanceof Date ? course.created_at : new Date(course.created_at))}
                </Text>
              </View>
            </View>
            <View style={styles.actions}>
              {checkingEnrollment ? (
                <View style={styles.checkingContainer}>
                  <ActivityIndicator size="small" color={colors.primary} />
                  <Text style={[styles.checkingText, { color: colors.textSecondary }]}>
                    Verificando inscripción...
                  </Text>
                </View>
              ) : !isEnrolled ? (
                <Button
                  title={isEnrolling ? "Inscribiendo..." : "Inscribirse"}
                  onPress={handleEnroll}
                  variant="primary"
                  style={styles.enrollButton}
                  disabled={isEnrolling}
                />
              ) : (
                <>
                  <Button
                    title="Ir al curso"
                    onPress={handleGoToCourse}
                    variant="primary"
                    style={styles.enrollButton}
                  />
                  {!isTeacher && (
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
                </>
              )}
            </View>
          </View>

          {/* Description */}
          <View
            style={[
              styles.section,
              { backgroundColor: colors.surface, borderColor: colors.border },
            ]}
          >
            <Text style={[styles.sectionTitle, { color: colors.text }]}>
              Descripción
            </Text>
            <Text style={[styles.description, { color: colors.textSecondary }]}>
              {course.description}
            </Text>
          </View>

          {/* Creator Profile */}
          {creator && (
            <View
              style={[
                styles.section,
                { backgroundColor: colors.surface, borderColor: colors.border },
              ]}
            >
              <Text style={[styles.sectionTitle, { color: colors.text }]}>
                Sobre el creador
              </Text>
              <View style={styles.creatorProfile}>
                <View style={[styles.creatorAvatar, { backgroundColor: colors.primary }]}>
                  <Text style={styles.avatarText}>
                    {creator.name.charAt(0).toUpperCase()}
                  </Text>
                </View>
                <View style={styles.creatorInfo}>
                  <Text style={[styles.creatorName, { color: colors.text }]}>
                    {creator.name}
                  </Text>
                  <Text style={[styles.creatorEmail, { color: colors.textSecondary }]}>
                    {creator.email}
                  </Text>
                  <Text style={[styles.creatorDate, { color: colors.textSecondary }]}>
                    Miembro desde {formatDate(creator.created_at instanceof Date ? creator.created_at : new Date(creator.created_at))}
                  </Text>
                </View>
              </View>
            </View>
          )}
        </View>
      </ScrollView>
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
  backButton: {
    marginBottom: 20,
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
    marginBottom: 20,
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
  actions: {
    marginTop: 8,
  },
  enrollButton: {
    width: '100%',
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
    marginBottom: 12,
  },
  description: {
    fontSize: 16,
    lineHeight: 24,
  },
  creatorProfile: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 16,
    marginTop: 8,
  },
  creatorAvatar: {
    width: 60,
    height: 60,
    borderRadius: 30,
    alignItems: 'center',
    justifyContent: 'center',
  },
  avatarText: {
    fontSize: 24,
    fontWeight: '700',
    color: '#FFFFFF',
  },
  creatorInfo: {
    flex: 1,
  },
  creatorName: {
    fontSize: 18,
    fontWeight: '600',
    marginBottom: 4,
  },
  creatorEmail: {
    fontSize: 14,
    marginBottom: 4,
  },
  creatorDate: {
    fontSize: 12,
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
  checkingContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
    paddingVertical: 12,
  },
  checkingText: {
    fontSize: 14,
  },
  unsubscribeSection: {
    borderRadius: 16,
    padding: 24,
    marginTop: 20,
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

