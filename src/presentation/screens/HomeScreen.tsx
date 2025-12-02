import React, { useState, useMemo, useCallback, useRef } from 'react';
import { View, Text, StyleSheet, FlatList, ScrollView, ActivityIndicator, TextInput, TouchableOpacity, Alert } from 'react-native';
import { useFocusEffect } from '@react-navigation/native';
import { Navbar } from '../components/Navbar';
import { SearchBar } from '../components/SearchBar';
import { CourseCard } from '../components/CourseCard';
import { Button } from '../components/Button';
import { useTheme } from '../hooks/ThemeContext';
import { useAppNavigation } from '../navigation/useAppNavigation';
import { useCourses } from '../hooks/useCourses';
import { useAuth } from '../auth/AuthContext';
import { DIContainer } from '../../di/container';

export const HomeScreen: React.FC = () => {
  const navigation = useAppNavigation();
  const { colors } = useTheme();
  const { userId, isAuthenticated } = useAuth();
  const [searchQuery, setSearchQuery] = useState('');
  const [enrolledCourseIds, setEnrolledCourseIds] = useState<Set<string>>(new Set());
  const [loadingEnrollments, setLoadingEnrollments] = useState(false);
  const [invitationCode, setInvitationCode] = useState('');
  const [joiningByCode, setJoiningByCode] = useState(false);
  
  const container = DIContainer.getInstance();
  const { courses, loading, error, refresh: refreshCourses } = useCourses(container.getAllCoursesUseCase);
  const isMountedRef = useRef(true);
  const refreshCoursesRef = useRef(refreshCourses);
  const userIdRef = useRef(userId);
  const isAuthenticatedRef = useRef(isAuthenticated);

  // Mantener referencias actualizadas
  React.useEffect(() => {
    refreshCoursesRef.current = refreshCourses;
    userIdRef.current = userId;
    isAuthenticatedRef.current = isAuthenticated;
  }, [refreshCourses, userId, isAuthenticated]);

  // Cargar cursos inscritos del usuario
  const loadEnrollments = useCallback(async () => {
    const currentUserId = userIdRef.current;
    const currentIsAuthenticated = isAuthenticatedRef.current;
    
    if (!currentIsAuthenticated || !currentUserId) {
      setEnrolledCourseIds(new Set());
      return;
    }

    try {
      setLoadingEnrollments(true);
      const memberships = await container.getCourseMembershipsByUserIdUseCase.execute(currentUserId);
      if (isMountedRef.current) {
        const enrolledIds = new Set(
          memberships
            .filter((m) => m.role === 'estudiante' || m.role === 'student')
            .map((m) => m.course_id)
        );
        setEnrolledCourseIds(enrolledIds);
      }
    } catch (error) {
      console.error('Error loading enrollments:', error);
      if (isMountedRef.current) {
        setEnrolledCourseIds(new Set());
      }
    } finally {
      if (isMountedRef.current) {
        setLoadingEnrollments(false);
      }
    }
  }, []);

  // Cargar inscripciones inicialmente
  React.useEffect(() => {
    if (isAuthenticated && userId) {
      loadEnrollments();
    }
  }, [isAuthenticated, userId, loadEnrollments]);

  // Recargar cuando se enfoca la pantalla
  useFocusEffect(
    React.useCallback(() => {
      // Recargar cursos
      refreshCoursesRef.current();
      
      // Recargar inscripciones si el usuario está autenticado
      if (isAuthenticatedRef.current && userIdRef.current) {
        loadEnrollments();
      }
    }, [loadEnrollments])
  );

  const handleJoinByCode = async () => {
    if (!isAuthenticated || !userId) {
      Alert.alert('Error', 'Debes iniciar sesión para unirte a un curso');
      return;
    }

    if (!invitationCode.trim()) {
      Alert.alert('Error', 'Por favor ingresa un código de invitación');
      return;
    }

    try {
      setJoiningByCode(true);
      await container.joinCourseByCodeUseCase.execute(invitationCode.trim(), userId);
      
      Alert.alert(
        '¡Éxito!',
        'Te has unido al curso exitosamente',
        [
          {
            text: 'Ver mis cursos',
            onPress: () => {
              navigation.navigate('MyCourses');
              setInvitationCode('');
            },
          },
          {
            text: 'Continuar',
            onPress: () => {
              setInvitationCode('');
              // Recargar cursos e inscripciones
              refreshCoursesRef.current();
              loadEnrollments();
            },
          },
        ]
      );
    } catch (error) {
      const errorMessage = error instanceof Error ? error.message : 'No se pudo unir al curso';
      Alert.alert('Error', errorMessage);
    } finally {
      setJoiningByCode(false);
    }
  };

  const filteredCourses = useMemo(() => {
    // Filtrar cursos: excluir los creados por el usuario actual y los ya inscritos
    let availableCourses = courses;
    
    if (isAuthenticated && userId) {
      availableCourses = courses.filter(
        (course) => 
          course.creator_id !== userId && 
          !enrolledCourseIds.has(course._id)
      );
    }
    
    // Aplicar filtro de búsqueda si existe
    if (!searchQuery.trim()) {
      return availableCourses;
    }
    const query = searchQuery.toLowerCase();
    return availableCourses.filter(
      (course) =>
        course.name.toLowerCase().includes(query) ||
        course.description.toLowerCase().includes(query)
    );
  }, [searchQuery, courses, userId, isAuthenticated, enrolledCourseIds]);

  return (
    <View style={[styles.container, { backgroundColor: colors.background }]}>
      <Navbar />

      <ScrollView style={styles.scrollView}>
        {/* Hero Section */}
        <View style={[styles.heroSection, { backgroundColor: colors.primary }]}>
          <View style={styles.heroContent}>
            <Text style={[styles.heroTitle, { color: colors.onPrimary }]}>Explora y aprende</Text>
            <Text style={[styles.heroSubtitle, { color: colors.onPrimary + 'E6' }]}>
              Descubre miles de cursos y expande tus conocimientos
            </Text>
            <View style={styles.searchWrapper}>
              <SearchBar
                value={searchQuery}
                onChangeText={setSearchQuery}
                placeholder="Explorar cursos..."
              />
            </View>
          </View>
        </View>

        {/* Join by Code Section */}
        {isAuthenticated && (
          <View style={[styles.joinByCodeSection, { backgroundColor: colors.surface, borderColor: colors.border }]}>
            <View style={styles.joinByCodeHeader}>
              <Text style={styles.joinByCodeIcon}>🎫</Text>
              <View style={styles.joinByCodeTitleContainer}>
                <Text style={[styles.joinByCodeTitle, { color: colors.text }]}>
                  Unirse por código
                </Text>
                <Text style={[styles.joinByCodeSubtitle, { color: colors.textSecondary }]}>
                  Ingresa el código de invitación del curso
                </Text>
              </View>
            </View>
            <View style={styles.joinByCodeInputContainer}>
              <TextInput
                style={[
                  styles.joinByCodeInput,
                  {
                    backgroundColor: colors.background,
                    color: colors.text,
                    borderColor: colors.border,
                  },
                ]}
                placeholder="Código de invitación"
                placeholderTextColor={colors.textSecondary}
                value={invitationCode}
                onChangeText={setInvitationCode}
                autoCapitalize="none"
                autoCorrect={false}
                editable={!joiningByCode}
              />
              <TouchableOpacity
                style={[
                  styles.joinByCodeButton,
                  {
                    backgroundColor: colors.primary,
                    opacity: joiningByCode || !invitationCode.trim() ? 0.6 : 1,
                  },
                ]}
                onPress={handleJoinByCode}
                disabled={joiningByCode || !invitationCode.trim()}
                activeOpacity={0.8}
              >
                {joiningByCode ? (
                  <ActivityIndicator size="small" color="#FFFFFF" />
                ) : (
                  <Text style={[styles.joinByCodeButtonText, { color: colors.onPrimary }]}>
                    Unirse
                  </Text>
                )}
              </TouchableOpacity>
            </View>
          </View>
        )}

        {/* Courses Section */}
        <View style={styles.coursesSection}>
          <View style={styles.sectionHeader}>
            <Text style={[styles.sectionTitle, { color: colors.text }]}>
              Cursos disponibles
            </Text>
            <Text style={[styles.courseCount, { color: colors.textSecondary, backgroundColor: colors.secondaryContainer }]}>
              {filteredCourses.length} cursos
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
            <View style={styles.coursesGrid}>
              {filteredCourses.map((item) => (
                <CourseCard
                  key={item._id}
                  course={item}
                  onPress={() => navigation.navigate('CourseDetail', { courseId: item._id })}
                />
              ))}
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
  heroSection: {
    paddingVertical: 60,
    paddingHorizontal: 20,
    borderBottomLeftRadius: 30,
    borderBottomRightRadius: 30,
  },
  heroContent: {
    maxWidth: 600,
    alignSelf: 'center',
    width: '100%',
  },
  heroTitle: {
    fontSize: 32,
    fontWeight: '700',
    marginBottom: 12,
    textAlign: 'center',
  },
  heroSubtitle: {
    fontSize: 16,
    marginBottom: 30,
    textAlign: 'center',
  },
  searchWrapper: {
    marginTop: 0,
  },
  joinByCodeSection: {
    marginHorizontal: 20,
    marginTop: 20,
    marginBottom: 10,
    padding: 20,
    borderRadius: 16,
    borderWidth: 1,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 3,
  },
  joinByCodeHeader: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    marginBottom: 16,
    gap: 12,
  },
  joinByCodeIcon: {
    fontSize: 32,
  },
  joinByCodeTitleContainer: {
    flex: 1,
  },
  joinByCodeTitle: {
    fontSize: 18,
    fontWeight: '700',
    marginBottom: 4,
  },
  joinByCodeSubtitle: {
    fontSize: 14,
  },
  joinByCodeInputContainer: {
    flexDirection: 'row',
    gap: 12,
    alignItems: 'center',
  },
  joinByCodeInput: {
    flex: 1,
    paddingHorizontal: 16,
    paddingVertical: 12,
    borderRadius: 12,
    borderWidth: 1,
    fontSize: 16,
  },
  joinByCodeButton: {
    paddingHorizontal: 24,
    paddingVertical: 12,
    borderRadius: 12,
    minWidth: 100,
    alignItems: 'center',
    justifyContent: 'center',
  },
  joinByCodeButtonText: {
    fontSize: 16,
    fontWeight: '600',
  },
  coursesSection: {
    padding: 20,
  },
  sectionHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 20,
  },
  sectionTitle: {
    fontSize: 24,
    fontWeight: '700',
  },
  courseCount: {
    fontSize: 14,
    fontWeight: '500',
    paddingVertical: 6,
    paddingHorizontal: 12,
    borderRadius: 20,
    overflow: 'hidden',
  },
  coursesGrid: {
    marginBottom: 40,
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
