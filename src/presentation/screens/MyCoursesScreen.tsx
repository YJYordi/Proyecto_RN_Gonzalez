import React, { useState, useEffect, useCallback } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  ActivityIndicator,
} from 'react-native';
import { useNavigation, useFocusEffect } from '@react-navigation/native';
import { NativeStackNavigationProp } from '@react-navigation/native-stack';
import { Navbar } from '../components/Navbar';
import { CourseCard } from '../components/CourseCard';
import { useTheme } from '../hooks/ThemeContext';
import { useAuth } from '../auth/AuthContext';
import { DIContainer } from '../../di/container';
import { RootStackParamList } from '../navigation/types';

type NavigationProp = NativeStackNavigationProp<RootStackParamList>;

export const MyCoursesScreen: React.FC = () => {
  const { colors } = useTheme();
  const navigation = useNavigation<NavigationProp>();
  const { userId, isAuthenticated } = useAuth();
  const container = DIContainer.getInstance();
  
  const [createdCourses, setCreatedCourses] = useState<any[]>([]);
  const [enrolledCourses, setEnrolledCourses] = useState<any[]>([]);
  const [loading, setLoading] = useState<boolean>(true);
  const [error, setError] = useState<string | null>(null);

  const loadMyCourses = useCallback(async () => {
    if (!isAuthenticated || !userId) {
      setLoading(false);
      return;
    }

    try {
      setLoading(true);
      setError(null);

      // Cargar cursos creados por el usuario
      const created = await container.getCoursesByCreatorIdUseCase.execute(userId);
      setCreatedCourses(created);

      // Cargar cursos inscritos (membresías donde el usuario es estudiante)
      try {
        const memberships = await container.getCourseMembershipsByUserIdUseCase.execute(userId);
        const enrolledCourseIds = memberships
          .filter((m) => m.role === 'estudiante' || m.role === 'student')
          .map((m) => m.course_id);

        if (enrolledCourseIds.length > 0) {
          // Obtener los detalles de los cursos inscritos
          const enrolledPromises = enrolledCourseIds.map((courseId: string) =>
            container.getCourseByIdUseCase.execute(courseId).catch(() => null)
          );
          const enrolledResults = await Promise.all(enrolledPromises);
          const enrolled = enrolledResults.filter((course) => course !== null);
          setEnrolledCourses(enrolled);
        } else {
          setEnrolledCourses([]);
        }
      } catch (membershipError) {
        console.error('Error loading course memberships:', membershipError);
        // Si falla, simplemente dejar los cursos inscritos vacíos
        setEnrolledCourses([]);
      }
    } catch (err) {
      console.error('Error loading my courses:', err);
      setError(err instanceof Error ? err.message : 'Error al cargar los cursos');
    } finally {
      setLoading(false);
    }
  }, [isAuthenticated, userId, container]);

  // Cargar cursos cuando se enfoca la pantalla
  useFocusEffect(
    useCallback(() => {
      loadMyCourses();
    }, [loadMyCourses])
  );

  return (
    <View style={[styles.container, { backgroundColor: colors.background }]}>
      <Navbar />

      <ScrollView style={styles.scrollView}>
        <View style={styles.content}>
          {/* Header with Back Button */}
          <View
            style={[
              styles.headerRow,
              { backgroundColor: colors.surface, borderColor: colors.border },
            ]}
          >
            <TouchableOpacity
              style={styles.backButton}
              onPress={() => navigation.navigate('Home')}
              activeOpacity={0.7}
            >
              <Text style={[styles.backText, { color: colors.primary }]}>← Volver</Text>
            </TouchableOpacity>
          </View>

          {/* Header */}
          <View
            style={[
              styles.header,
              { backgroundColor: colors.surface, borderColor: colors.border },
            ]}
          >
            <Text style={[styles.title, { color: colors.text }]}>Mis Cursos</Text>
            <Text style={[styles.subtitle, { color: colors.textSecondary }]}>
              Gestiona tus cursos creados e inscripciones
            </Text>
          </View>

          {loading ? (
            <View style={styles.loadingContainer}>
              <ActivityIndicator size="large" color={colors.primary} />
              <Text style={[styles.loadingText, { color: colors.textSecondary }]}>
                Cargando cursos...
              </Text>
            </View>
          ) : error ? (
            <View style={styles.errorContainer}>
              <Text style={[styles.errorText, { color: colors.error }]}>
                {error}
              </Text>
            </View>
          ) : (
            <>
              {/* Created Courses */}
              <View style={styles.section}>
                <View style={styles.sectionHeader}>
                  <Text style={[styles.sectionTitle, { color: colors.text }]}>
                    Cursos creados
                  </Text>
                  <Text style={[styles.courseCount, { color: colors.textSecondary }]}>
                    {createdCourses.length} cursos
                  </Text>
                </View>
                {createdCourses.length > 0 ? (
              <View style={styles.coursesList}>
                {createdCourses.map((course) => (
                  <CourseCard
                    key={course._id}
                    course={course}
                    onPress={() => navigation.navigate('CourseManagement', { courseId: course._id })}
                  />
                ))}
              </View>
            ) : (
              <View
                style={[
                  styles.emptyState,
                  { backgroundColor: colors.surface, borderColor: colors.border },
                ]}
              >
                <Text style={[styles.emptyText, { color: colors.textSecondary }]}>
                  No has creado ningún curso aún.
                </Text>
                <TouchableOpacity onPress={() => navigation.navigate('CreateCourse')}>
                  <Text style={[styles.emptyLink, { color: colors.primary }]}>
                    Crear mi primer curso
                  </Text>
                </TouchableOpacity>
              </View>
            )}
              </View>

              {/* Enrolled Courses */}
              <View style={styles.section}>
            <View style={styles.sectionHeader}>
              <Text style={[styles.sectionTitle, { color: colors.text }]}>
                Cursos inscritos
              </Text>
              <Text style={[styles.courseCount, { color: colors.textSecondary }]}>
                {enrolledCourses.length} cursos
              </Text>
            </View>
            {enrolledCourses.length > 0 ? (
              <View style={styles.coursesList}>
                {enrolledCourses.map((course) => (
                  <CourseCard
                    key={course._id}
                    course={course}
                    onPress={() => navigation.navigate('CourseContent', { courseId: course._id })}
                  />
                ))}
              </View>
            ) : (
              <View
                style={[
                  styles.emptyState,
                  { backgroundColor: colors.surface, borderColor: colors.border },
                ]}
              >
                <Text style={[styles.emptyText, { color: colors.textSecondary }]}>
                  No estás inscrito en ningún curso.
                </Text>
                <TouchableOpacity onPress={() => navigation.navigate('Home')}>
                  <Text style={[styles.emptyLink, { color: colors.primary }]}>
                    Explorar cursos
                  </Text>
                </TouchableOpacity>
              </View>
            )}
              </View>
            </>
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
  scrollView: {
    flex: 1,
  },
  content: {
    padding: 20,
  },
  backText: {
    fontSize: 16,
    fontWeight: '500',
  },
  header: {
    marginBottom: 32,
    padding: 20,
    borderRadius: 12,
    borderWidth: 1,
    elevation: 2,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.08,
    shadowRadius: 8,
  },
  title: {
    fontSize: 28,
    fontWeight: '700',
    marginBottom: 8,
  },
  subtitle: {
    fontSize: 16,
  },
  section: {
    marginBottom: 32,
  },
  sectionHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 16,
  },
  sectionTitle: {
    fontSize: 20,
    fontWeight: '700',
  },
  courseCount: {
    fontSize: 14,
    fontWeight: '500',
  },
  coursesList: {
    gap: 16,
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
    marginBottom: 12,
    textAlign: 'center',
  },
  emptyLink: {
    fontSize: 16,
    fontWeight: '600',
  },
  loadingContainer: {
    padding: 40,
    alignItems: 'center',
    justifyContent: 'center',
  },
  loadingText: {
    marginTop: 12,
    fontSize: 14,
  },
  errorContainer: {
    padding: 20,
    alignItems: 'center',
  },
  errorText: {
    fontSize: 14,
    textAlign: 'center',
  },
});

