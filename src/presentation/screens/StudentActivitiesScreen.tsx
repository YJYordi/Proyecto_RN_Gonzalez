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
import { useCourse } from '../hooks/useCourse';
import { useCategoriesByCourse } from '../hooks/useCategories';
import { DIContainer } from '../../di/container';
import { RootStackParamList } from '../navigation/types';

type NavigationProp = NativeStackNavigationProp<RootStackParamList>;
type RouteProp = {
  key: string;
  name: 'StudentActivities';
  params: { courseId: string };
};

export const StudentActivitiesScreen: React.FC = () => {
  const route = useRoute<RouteProp>();
  const navigation = useNavigation<NavigationProp>();
  const { courseId } = route.params;
  const { colors } = useTheme();
  const container = DIContainer.getInstance();
  
  const { course, loading: courseLoading, error: courseError } = useCourse(
    container.getCourseByIdUseCase,
    courseId
  );
  const { categories, loading: categoriesLoading, error: categoriesError } = useCategoriesByCourse(
    container.getCategoriesByCourseIdUseCase,
    courseId
  );
  
  const [activitiesByCategory, setActivitiesByCategory] = useState<{ [key: string]: any[] }>({});
  const [loadingActivities, setLoadingActivities] = useState<{ [key: string]: boolean }>({});
  const [menuVisible, setMenuVisible] = useState(false);
  
  // Cargar actividades por categoría
  useEffect(() => {
    if (categories.length > 0) {
      const loadAllActivities = async () => {
        const activitiesMap: { [key: string]: any[] } = {};
        const loadingMap: { [key: string]: boolean } = {};
        
        for (const category of categories) {
          loadingMap[category._id] = true;
          try {
            const activities = await container.getActivitiesByCategoryIdUseCase.execute(category._id);
            // Filtrar solo actividades visibles para estudiantes
            activitiesMap[category._id] = activities.filter((activity) => activity.visibility !== false);
          } catch (error) {
            console.error(`Error loading activities for category ${category._id}:`, error);
            activitiesMap[category._id] = [];
          } finally {
            loadingMap[category._id] = false;
          }
        }
        
        setActivitiesByCategory(activitiesMap);
        setLoadingActivities(loadingMap);
      };
      
      loadAllActivities();
    }
  }, [categories]);

  const formatDate = (dateString: string) => {
    const date = new Date(dateString);
    return date.toLocaleDateString('es-ES', {
      year: 'numeric',
      month: 'long',
      day: 'numeric',
    });
  };

  const formatDateTime = (date: Date) => {
    return `${date.toLocaleDateString('es-ES', {
      year: 'numeric',
      month: 'long',
      day: 'numeric',
    })} ${date.toLocaleTimeString('es-ES', {
      hour: '2-digit',
      minute: '2-digit',
    })}`;
  };

  const isDueDatePassed = (dueDate?: Date): boolean => {
    if (!dueDate) return false;
    return new Date() > new Date(dueDate);
  };

  if (courseLoading || categoriesLoading) {
    return (
      <View style={[styles.container, { backgroundColor: colors.background }]}>
        <Navbar />
        <View style={styles.loadingContainer}>
          <ActivityIndicator size="large" color={colors.primary} />
          <Text style={[styles.loadingText, { color: colors.textSecondary }]}>
            Cargando actividades...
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
          {/* Back Button */}
          <TouchableOpacity
            style={[
              styles.backButton,
              { backgroundColor: colors.surface, borderColor: colors.border },
            ]}
            onPress={() => navigation.navigate('CourseContent', { courseId })}
            activeOpacity={0.7}
          >
            <Text style={styles.backIcon}>←</Text>
            <Text style={[styles.backText, { color: colors.primary }]}>
              Volver a contenido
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
              Actividades del Curso
            </Text>
            <Text style={[styles.subtitle, { color: colors.textSecondary }]}>
              {course.name}
            </Text>
          </View>

          {/* Activities by Category */}
          {categories.length > 0 ? (
            <View style={styles.categoriesSection}>
              {categories.map((category) => {
                const categoryActivities = activitiesByCategory[category._id] || [];
                const isLoading = loadingActivities[category._id];
                
                // Solo mostrar categorías que tengan actividades visibles o que estén cargando
                if (categoryActivities.length === 0 && !isLoading) {
                  return null;
                }
                
                return (
                  <View
                    key={category._id}
                    style={[
                      styles.categorySection,
                      { backgroundColor: colors.surface, borderColor: colors.border },
                    ]}
                  >
                    <View style={styles.categoryHeader}>
                      <Text style={[styles.categoryTitle, { color: colors.text }]}>
                        {category.name}
                      </Text>
                      {!isLoading && (
                        <View
                          style={[
                            styles.categoryBadge,
                            { backgroundColor: colors.primary + '20' },
                          ]}
                        >
                          <Text style={[styles.categoryBadgeText, { color: colors.primary }]}>
                            {categoryActivities.length} actividad{categoryActivities.length !== 1 ? 'es' : ''}
                          </Text>
                        </View>
                      )}
                    </View>
                    
                    {isLoading ? (
                      <View style={styles.loadingCategoryContainer}>
                        <ActivityIndicator size="small" color={colors.primary} />
                        <Text style={[styles.loadingCategoryText, { color: colors.textSecondary }]}>
                          Cargando actividades...
                        </Text>
                      </View>
                    ) : (
                      <View style={styles.activitiesSection}>
                        {categoryActivities.map((activity) => (
                          <View
                            key={activity._id}
                            style={[
                              styles.activityCard,
                              { backgroundColor: colors.surface, borderColor: colors.border },
                            ]}
                          >
                            <Text style={[styles.activityName, { color: colors.text }]}>
                              {activity.name}
                            </Text>
                            <Text
                              style={[styles.activityDescription, { color: colors.textSecondary }]}
                            >
                              {activity.description || 'Sin descripción'}
                            </Text>
                            <View style={styles.activityMeta}>
                              {activity.duration_minutes && (
                                <Text style={[styles.activityDuration, { color: colors.textSecondary }]}>
                                  ⏱️ {activity.duration_minutes} min
                                </Text>
                              )}
                              {activity.created_at && (
                                <Text style={[styles.activityDate, { color: colors.textSecondary }]}>
                                  📅 Creada: {formatDate(activity.created_at)}
                                </Text>
                              )}
                              {activity.due_date && (
                                <Text
                                  style={[
                                    styles.activityDueDate,
                                    {
                                      color: isDueDatePassed(activity.due_date)
                                        ? colors.error
                                        : colors.textSecondary,
                                      fontWeight: '600',
                                    },
                                  ]}
                                >
                                  ⏰ Entrega: {formatDateTime(new Date(activity.due_date))}
                                </Text>
                              )}
                            </View>
                            {activity.due_date && isDueDatePassed(activity.due_date) && (
                              <View
                                style={[
                                  styles.expiredBadge,
                                  { backgroundColor: colors.error + '20', borderColor: colors.error },
                                ]}
                              >
                                <Text style={[styles.expiredText, { color: colors.error }]}>
                                  ⚠️ Fecha de entrega vencida
                                </Text>
                              </View>
                            )}
                            <TouchableOpacity
                              style={[
                                styles.submitButton,
                                {
                                  backgroundColor: activity.due_date && isDueDatePassed(activity.due_date)
                                    ? colors.error + '40'
                                    : colors.primary,
                                  opacity: activity.due_date && isDueDatePassed(activity.due_date) ? 0.6 : 1,
                                },
                              ]}
                              onPress={() => {
                                if (activity.due_date && isDueDatePassed(activity.due_date)) {
                                  Alert.alert(
                                    'Entrega cerrada',
                                    'La fecha de entrega para esta actividad ya ha pasado.'
                                  );
                                } else {
                                  Alert.alert('Entregar actividad', 'Funcionalidad de entrega pendiente');
                                }
                              }}
                              disabled={activity.due_date && isDueDatePassed(activity.due_date)}
                              activeOpacity={0.7}
                            >
                              <Text
                                style={[
                                  styles.submitButtonText,
                                  {
                                    color:
                                      activity.due_date && isDueDatePassed(activity.due_date)
                                        ? colors.error
                                        : colors.onPrimary,
                                  },
                                ]}
                              >
                                {activity.due_date && isDueDatePassed(activity.due_date)
                                  ? 'Entrega cerrada'
                                  : 'Entregar actividad'}
                              </Text>
                            </TouchableOpacity>
                          </View>
                        ))}
                      </View>
                    )}
                  </View>
                );
              })}
            </View>
          ) : (
            <View
              style={[
                styles.emptyState,
                { backgroundColor: colors.surface, borderColor: colors.border },
              ]}
            >
              <Text style={[styles.emptyText, { color: colors.textSecondary }]}>
                No hay categorías con actividades disponibles.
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
          // Ya estamos en actividades
        }}
        onGroupsPress={() => {
          setMenuVisible(false);
          navigation.navigate('ViewGroups', { courseId });
        }}
        onGradesPress={() => {
          setMenuVisible(false);
          navigation.navigate('StudentGrades', { courseId });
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
  categoriesSection: {
    gap: 24,
  },
  categorySection: {
    borderRadius: 16,
    padding: 20,
    borderWidth: 1,
  },
  categoryHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 16,
  },
  categoryTitle: {
    fontSize: 20,
    fontWeight: '700',
  },
  categoryBadge: {
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 12,
  },
  categoryBadgeText: {
    fontSize: 12,
    fontWeight: '600',
  },
  activitiesSection: {
    gap: 12,
  },
  activityCard: {
    borderRadius: 12,
    padding: 16,
    borderWidth: 1,
  },
  activityName: {
    fontSize: 18,
    fontWeight: '600',
    marginBottom: 8,
  },
  activityDescription: {
    fontSize: 14,
    marginBottom: 12,
    lineHeight: 20,
  },
  activityMeta: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 12,
  },
  activityDuration: {
    fontSize: 12,
  },
  activityDate: {
    fontSize: 12,
  },
  activityDueDate: {
    fontSize: 12,
    marginTop: 4,
  },
  expiredBadge: {
    paddingVertical: 8,
    paddingHorizontal: 12,
    borderRadius: 8,
    borderWidth: 1,
    marginTop: 8,
    alignItems: 'center',
  },
  expiredText: {
    fontSize: 12,
    fontWeight: '600',
  },
  submitButton: {
    marginTop: 12,
    paddingVertical: 12,
    paddingHorizontal: 16,
    borderRadius: 12,
    alignItems: 'center',
    justifyContent: 'center',
  },
  submitButtonText: {
    fontSize: 14,
    fontWeight: '600',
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
  loadingCategoryContainer: {
    padding: 20,
    alignItems: 'center',
    justifyContent: 'center',
  },
  loadingCategoryText: {
    marginTop: 8,
    fontSize: 12,
  },
});

