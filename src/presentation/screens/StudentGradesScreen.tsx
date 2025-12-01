import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  ActivityIndicator,
} from 'react-native';
import { useRoute, useNavigation } from '@react-navigation/native';
import { NativeStackNavigationProp } from '@react-navigation/native-stack';
import { Navbar } from '../components/Navbar';
import { HamburgerMenu } from '../components/HamburgerMenu';
import { useTheme } from '../hooks/ThemeContext';
import { useCourse } from '../hooks/useCourse';
import { DIContainer } from '../../di/container';
import { RootStackParamList } from '../navigation/types';

type NavigationProp = NativeStackNavigationProp<RootStackParamList>;
type RouteProp = {
  key: string;
  name: 'StudentGrades';
  params: { courseId: string };
};

export const StudentGradesScreen: React.FC = () => {
  const route = useRoute<RouteProp>();
  const navigation = useNavigation<NavigationProp>();
  const { courseId } = route.params;
  const { colors } = useTheme();
  const container = DIContainer.getInstance();
  const [menuVisible, setMenuVisible] = useState(false);
  
  const { course, loading: courseLoading, error: courseError } = useCourse(
    container.getCourseByIdUseCase,
    courseId
  );

  // TODO: Cuando se implemente la API de calificaciones, reemplazar este mock
  const [grades, setGrades] = useState<any[]>([]);
  const [loadingGrades, setLoadingGrades] = useState(false);

  useEffect(() => {
    // Simular carga de calificaciones
    // En el futuro, esto se conectará a la API
    setLoadingGrades(true);
    setTimeout(() => {
      setGrades([
        {
          _id: 'grade_001',
          activity_name: 'Tarea 1: Introducción',
          category_name: 'Tareas',
          score: 85,
          max_score: 100,
          percentage: 85,
          feedback: 'Buen trabajo, pero puedes mejorar en la parte de conceptos avanzados.',
          graded_at: new Date().toISOString(),
        },
        {
          _id: 'grade_002',
          activity_name: 'Quiz Semanal',
          category_name: 'Evaluaciones',
          score: 18,
          max_score: 20,
          percentage: 90,
          feedback: 'Excelente desempeño.',
          graded_at: new Date().toISOString(),
        },
      ]);
      setLoadingGrades(false);
    }, 1000);
  }, [courseId]);

  const formatDate = (dateString: string) => {
    const date = new Date(dateString);
    return date.toLocaleDateString('es-ES', {
      year: 'numeric',
      month: 'long',
      day: 'numeric',
    });
  };

  const getGradeColor = (percentage: number) => {
    if (percentage >= 90) return colors.success || '#4CAF50';
    if (percentage >= 70) return colors.primary || '#4A90E2';
    if (percentage >= 60) return colors.warning || '#FF9800';
    return colors.error || '#F44336';
  };

  const getGradeLabel = (percentage: number) => {
    if (percentage >= 90) return 'Excelente';
    if (percentage >= 80) return 'Muy Bueno';
    if (percentage >= 70) return 'Bueno';
    if (percentage >= 60) return 'Aprobado';
    return 'Reprobado';
  };

  if (courseLoading) {
    return (
      <View style={[styles.container, { backgroundColor: colors.background }]}>
        <Navbar />
        <View style={styles.loadingContainer}>
          <ActivityIndicator size="large" color={colors.primary} />
          <Text style={[styles.loadingText, { color: colors.textSecondary }]}>
            Cargando calificaciones...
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

  // Calcular promedio general
  const averagePercentage = grades.length > 0
    ? grades.reduce((sum, grade) => sum + grade.percentage, 0) / grades.length
    : 0;

  return (
    <View style={[styles.container, { backgroundColor: colors.background }]}>
      <Navbar />

      <ScrollView style={styles.scrollView}>
        <View style={styles.content}>
          {/* Back Button */}
          <TouchableOpacity
            style={[
              styles.backButton,
              { backgroundColor: colors.surface, borderColor: colors.border },
            ]}
            onPress={() => navigation.goBack()}
            activeOpacity={0.7}
          >
            <Text style={styles.backIcon}>←</Text>
            <Text style={[styles.backText, { color: colors.primary }]}>
              Volver
            </Text>
          </TouchableOpacity>

          {/* Hamburger Menu Button */}
          <TouchableOpacity
            style={[styles.hamburgerButton, { backgroundColor: colors.primary }]}
            onPress={() => setMenuVisible(true)}
            activeOpacity={0.7}
          >
            <Text style={styles.hamburgerIcon}>☰</Text>
          </TouchableOpacity>

          {/* Header */}
          <View style={styles.header}>
            <Text style={[styles.title, { color: colors.text }]}>
              Mis Calificaciones
            </Text>
            <Text style={[styles.subtitle, { color: colors.textSecondary }]}>
              {course.name}
            </Text>
          </View>

          {/* Average Grade Card */}
          {grades.length > 0 && (
            <View
              style={[
                styles.averageCard,
                {
                  backgroundColor: colors.surface,
                  borderColor: colors.border,
                },
              ]}
            >
              <Text style={[styles.averageLabel, { color: colors.textSecondary }]}>
                Promedio General
              </Text>
              <View style={styles.averageContent}>
                <Text
                  style={[
                    styles.averagePercentage,
                    { color: getGradeColor(averagePercentage) },
                  ]}
                >
                  {averagePercentage.toFixed(1)}%
                </Text>
                <View
                  style={[
                    styles.averageBadge,
                    { backgroundColor: getGradeColor(averagePercentage) + '20' },
                  ]}
                >
                  <Text
                    style={[
                      styles.averageBadgeText,
                      { color: getGradeColor(averagePercentage) },
                    ]}
                  >
                    {getGradeLabel(averagePercentage)}
                  </Text>
                </View>
              </View>
            </View>
          )}

          {/* Grades List */}
          {loadingGrades ? (
            <View style={styles.loadingGradesContainer}>
              <ActivityIndicator size="large" color={colors.primary} />
              <Text style={[styles.loadingGradesText, { color: colors.textSecondary }]}>
                Cargando calificaciones...
              </Text>
            </View>
          ) : grades.length > 0 ? (
            <View style={styles.gradesSection}>
              <Text style={[styles.sectionTitle, { color: colors.text }]}>
                Calificaciones por Actividad
              </Text>
              <View style={styles.gradesList}>
                {grades.map((grade) => (
                  <View
                    key={grade._id}
                    style={[
                      styles.gradeCard,
                      {
                        backgroundColor: colors.card,
                        borderColor: colors.border,
                      },
                    ]}
                  >
                    <View style={styles.gradeHeader}>
                      <View style={styles.gradeInfo}>
                        <Text style={[styles.gradeActivityName, { color: colors.text }]}>
                          {grade.activity_name}
                        </Text>
                        <Text style={[styles.gradeCategory, { color: colors.textSecondary }]}>
                          {grade.category_name}
                        </Text>
                      </View>
                      <View
                        style={[
                          styles.gradeScoreBadge,
                          { backgroundColor: getGradeColor(grade.percentage) + '20' },
                        ]}
                      >
                        <Text
                          style={[
                            styles.gradeScoreText,
                            { color: getGradeColor(grade.percentage) },
                          ]}
                        >
                          {grade.score}/{grade.max_score}
                        </Text>
                      </View>
                    </View>

                    <View style={styles.gradeDetails}>
                      <View style={styles.gradePercentageRow}>
                        <Text style={[styles.gradePercentageLabel, { color: colors.textSecondary }]}>
                          Calificación:
                        </Text>
                        <Text
                          style={[
                            styles.gradePercentageValue,
                            { color: getGradeColor(grade.percentage) },
                          ]}
                        >
                          {grade.percentage}% - {getGradeLabel(grade.percentage)}
                        </Text>
                      </View>

                      {grade.feedback && (
                        <View style={styles.feedbackContainer}>
                          <Text style={[styles.feedbackLabel, { color: colors.textSecondary }]}>
                            Comentarios:
                          </Text>
                          <Text style={[styles.feedbackText, { color: colors.text }]}>
                            {grade.feedback}
                          </Text>
                        </View>
                      )}

                      <Text style={[styles.gradeDate, { color: colors.textSecondary }]}>
                        📅 Calificado el {formatDate(grade.graded_at)}
                      </Text>
                    </View>
                  </View>
                ))}
              </View>
            </View>
          ) : (
            <View
              style={[
                styles.emptyState,
                { backgroundColor: colors.surface, borderColor: colors.border },
              ]}
            >
              <Text style={styles.emptyIcon}>📊</Text>
              <Text style={[styles.emptyText, { color: colors.textSecondary }]}>
                Aún no tienes calificaciones registradas
              </Text>
              <Text style={[styles.emptySubtext, { color: colors.textSecondary }]}>
                Las calificaciones aparecerán aquí una vez que el profesor las publique
              </Text>
            </View>
          )}
        </View>
      </ScrollView>

      <HamburgerMenu
        visible={menuVisible}
        onClose={() => setMenuVisible(false)}
        onContentPress={() => {
          setMenuVisible(false);
          navigation.navigate('CourseContent', { courseId });
        }}
        onActivitiesPress={() => {
          setMenuVisible(false);
          navigation.navigate('StudentActivities', { courseId });
        }}
        onGroupsPress={() => {
          setMenuVisible(false);
          navigation.navigate('ViewGroups', { courseId });
        }}
        onGradesPress={() => {
          setMenuVisible(false);
          // Ya estamos en calificaciones
        }}
        onClassmatesPress={() => {
          setMenuVisible(false);
          navigation.navigate('Classmates', { courseId });
        }}
        isTeacher={false}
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
  backButton: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 12,
    paddingHorizontal: 16,
    borderRadius: 12,
    borderWidth: 1,
    marginBottom: 20,
    gap: 8,
  },
  backIcon: {
    fontSize: 20,
    fontWeight: '600',
    color: '#4A90E2',
  },
  backText: {
    fontSize: 16,
    fontWeight: '600',
  },
  hamburgerButton: {
    position: 'absolute',
    top: 20,
    right: 20,
    width: 50,
    height: 50,
    borderRadius: 25,
    justifyContent: 'center',
    alignItems: 'center',
    elevation: 3,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.25,
    shadowRadius: 3.84,
    zIndex: 10,
  },
  hamburgerIcon: {
    fontSize: 24,
    color: '#FFFFFF',
    fontWeight: 'bold',
  },
  header: {
    marginBottom: 24,
  },
  title: {
    fontSize: 28,
    fontWeight: '700',
    marginBottom: 8,
  },
  subtitle: {
    fontSize: 16,
  },
  averageCard: {
    borderRadius: 16,
    padding: 24,
    marginBottom: 24,
    borderWidth: 1,
  },
  averageLabel: {
    fontSize: 14,
    fontWeight: '600',
    marginBottom: 12,
    textTransform: 'uppercase',
    letterSpacing: 0.5,
  },
  averageContent: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  averagePercentage: {
    fontSize: 48,
    fontWeight: '700',
  },
  averageBadge: {
    paddingHorizontal: 16,
    paddingVertical: 8,
    borderRadius: 20,
  },
  averageBadgeText: {
    fontSize: 14,
    fontWeight: '600',
  },
  gradesSection: {
    marginTop: 8,
  },
  sectionTitle: {
    fontSize: 20,
    fontWeight: '700',
    marginBottom: 16,
  },
  gradesList: {
    gap: 16,
  },
  gradeCard: {
    borderRadius: 16,
    padding: 20,
    borderWidth: 1,
  },
  gradeHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
    marginBottom: 16,
  },
  gradeInfo: {
    flex: 1,
    marginRight: 12,
  },
  gradeActivityName: {
    fontSize: 18,
    fontWeight: '700',
    marginBottom: 4,
  },
  gradeCategory: {
    fontSize: 14,
  },
  gradeScoreBadge: {
    paddingHorizontal: 16,
    paddingVertical: 8,
    borderRadius: 20,
  },
  gradeScoreText: {
    fontSize: 16,
    fontWeight: '700',
  },
  gradeDetails: {
    gap: 12,
  },
  gradePercentageRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  gradePercentageLabel: {
    fontSize: 14,
    fontWeight: '500',
  },
  gradePercentageValue: {
    fontSize: 16,
    fontWeight: '700',
  },
  feedbackContainer: {
    marginTop: 8,
    padding: 12,
    borderRadius: 12,
    backgroundColor: '#F5F5F5',
  },
  feedbackLabel: {
    fontSize: 12,
    fontWeight: '600',
    marginBottom: 6,
    textTransform: 'uppercase',
    letterSpacing: 0.5,
  },
  feedbackText: {
    fontSize: 14,
    lineHeight: 20,
  },
  gradeDate: {
    fontSize: 12,
    marginTop: 4,
  },
  emptyState: {
    borderRadius: 16,
    padding: 40,
    alignItems: 'center',
    borderWidth: 2,
    borderStyle: 'dashed',
    marginTop: 20,
  },
  emptyIcon: {
    fontSize: 64,
    marginBottom: 16,
  },
  emptyText: {
    fontSize: 18,
    fontWeight: '600',
    textAlign: 'center',
    marginBottom: 8,
  },
  emptySubtext: {
    fontSize: 14,
    textAlign: 'center',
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
    fontSize: 16,
    textAlign: 'center',
  },
  loadingGradesContainer: {
    padding: 40,
    alignItems: 'center',
    justifyContent: 'center',
  },
  loadingGradesText: {
    marginTop: 12,
    fontSize: 14,
  },
});

