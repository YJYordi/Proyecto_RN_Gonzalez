import React, { useState, useEffect, useCallback } from 'react';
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
import { HamburgerMenu } from '../components/HamburgerMenu';
import { Button } from '../components/Button';
import { useTheme } from '../hooks/ThemeContext';
import { useCourse } from '../hooks/useCourse';
import { useCategoriesByCourse } from '../hooks/useCategories';
import { useActivitiesByCategory } from '../hooks/useActivities';
import { DIContainer } from '../../di/container';
import { RootStackParamList } from '../navigation/types';

type NavigationProp = NativeStackNavigationProp<RootStackParamList>;
type RouteProp = {
  key: string;
  name: 'TeacherActivities';
  params: { courseId: string };
};

export const TeacherActivitiesScreen: React.FC = () => {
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

  // Función para cargar actividades
  const loadAllActivities = useCallback(async () => {
    if (categories.length > 0) {
      const activitiesMap: { [key: string]: any[] } = {};
      const loadingMap: { [key: string]: boolean } = {};
      
      for (const category of categories) {
        loadingMap[category._id] = true;
        try {
          const activities = await container.getActivitiesByCategoryIdUseCase.execute(category._id);
          activitiesMap[category._id] = activities;
        } catch (error) {
          console.error(`Error loading activities for category ${category._id}:`, error);
          activitiesMap[category._id] = [];
        } finally {
          loadingMap[category._id] = false;
        }
      }
      
      setActivitiesByCategory(activitiesMap);
      setLoadingActivities(loadingMap);
    }
  }, [categories, container]);

  // Cargar actividades por categoría
  useEffect(() => {
    loadAllActivities();
  }, [loadAllActivities]);

  // Recargar cuando se vuelve a la pantalla
  useFocusEffect(
    useCallback(() => {
      // Pequeño delay para asegurar que la navegación se complete
      const timer = setTimeout(() => {
        loadAllActivities();
      }, 100);
      return () => clearTimeout(timer);
    }, [loadAllActivities])
  );

  const handleEditActivity = (activity: any) => {
    navigation.navigate('EditActivity', {
      activityId: activity._id,
      courseId,
    });
  };

  const handleDeleteActivity = async (activity: any) => {
    Alert.alert(
      'Confirmar eliminación',
      `¿Estás seguro de que deseas eliminar la actividad "${activity.name}"?`,
      [
        { text: 'Cancelar', style: 'cancel' },
        {
          text: 'Eliminar',
          style: 'destructive',
          onPress: async () => {
            try {
              await container.deleteActivityUseCase.execute(activity._id);
              Alert.alert('Éxito', 'Actividad eliminada exitosamente');
              loadAllActivities();
            } catch (error) {
              const errorMessage = error instanceof Error ? error.message : 'No se pudo eliminar la actividad';
              Alert.alert('Error', errorMessage);
            }
          },
        },
      ]
    );
  };

  const formatDate = (date: Date | string) => {
    const dateObj = date instanceof Date ? date : new Date(date);
    return dateObj.toLocaleDateString('es-ES', {
      year: 'numeric',
      month: 'long',
      day: 'numeric',
    });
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

          {/* Header */}
          <View
            style={[
              styles.header,
              { backgroundColor: colors.surface, borderColor: colors.border },
            ]}
          >
            <View style={styles.headerActions}>
              <Text style={[styles.title, { color: colors.text }]}>
                Actividades del Curso
              </Text>
              <Button
                title="Nueva Actividad"
                onPress={() => {
                  // Navegar a crear actividad, pero necesitamos una categoría primero
                  if (categories.length > 0) {
                    navigation.navigate('CreateActivity', { categoryId: categories[0]._id });
                  } else {
                    // Si no hay categorías, navegar a crear categoría primero
                    navigation.navigate('CreateCategory', { courseId });
                  }
                }}
                variant="primary"
                style={styles.createButton}
              />
            </View>
            <Text style={[styles.subtitle, { color: colors.textSecondary }]}>
              {course.name}
            </Text>
          </View>

          {/* Activities by Category */}
          {categories.length > 0 ? (
            <View style={styles.categoriesSection}>
              {categories.map((category) => {
                const categoryActivities = activitiesByCategory[category._id] || [];
                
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
                      <View
                        style={[
                          styles.categoryBadge,
                          { backgroundColor: colors.primary + '20' },
                        ]}
                      >
                        <Text style={[styles.categoryBadgeText, { color: colors.primary }]}>
                          {`${(activitiesByCategory[category._id] || []).length} actividad${(activitiesByCategory[category._id] || []).length !== 1 ? 'es' : ''}`}
                        </Text>
                      </View>
                    </View>
                    
                    {loadingActivities[category._id] ? (
                      <View style={styles.loadingCategoryContainer}>
                        <ActivityIndicator size="small" color={colors.primary} />
                        <Text style={[styles.loadingCategoryText, { color: colors.textSecondary }]}>
                          Cargando actividades...
                        </Text>
                      </View>
                    ) : (activitiesByCategory[category._id] || []).length > 0 ? (
                      <View style={styles.activitiesSection}>
                        {(activitiesByCategory[category._id] || []).map((activity) => (
                          <View
                            key={activity._id}
                            style={[
                              styles.activityCard,
                              { backgroundColor: colors.card, borderColor: colors.border },
                            ]}
                          >
                            <View style={styles.activityHeader}>
                              <Text style={[styles.activityName, { color: colors.text }]}>
                                {activity.name}
                              </Text>
                              <View style={styles.activityActions}>
                                <TouchableOpacity
                                  style={styles.actionButton}
                                  onPress={() => handleEditActivity(activity)}
                                  activeOpacity={0.7}
                                >
                                  <Text style={styles.actionIcon}>✏️</Text>
                                </TouchableOpacity>
                                <TouchableOpacity
                                  style={styles.actionButton}
                                  onPress={() => handleDeleteActivity(activity)}
                                  activeOpacity={0.7}
                                >
                                  <Text style={styles.actionIcon}>🗑️</Text>
                                </TouchableOpacity>
                              </View>
                            </View>
                            <Text
                              style={[styles.activityDescription, { color: colors.textSecondary }]}
                            >
                              {activity.description}
                            </Text>
                            <View style={styles.activityMeta}>
                              <Text style={[styles.activityDuration, { color: colors.textSecondary }]}>
                                ⏱️ {activity.duration_minutes} min
                              </Text>
                              <Text style={[styles.activityDate, { color: colors.textSecondary }]}>
                                📅 {formatDate(activity.created_at)}
                              </Text>
                              {activity.visibility && (
                                <Text style={[styles.visibilityBadge, { color: colors.success }]}>
                                  👁️ Visible
                                </Text>
                              )}
                            </View>
                          </View>
                        ))}
                      </View>
                    ) : (
                      <View
                        style={[
                          styles.emptyCategoryState,
                          { backgroundColor: colors.card, borderColor: colors.border },
                        ]}
                      >
                        <Text style={[styles.emptyCategoryText, { color: colors.textSecondary }]}>
                          No hay actividades en esta categoría.
                        </Text>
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
                No hay categorías creadas.
              </Text>
              <Button
                title="Crear primera categoría"
                onPress={() => navigation.navigate('CreateCategory', { courseId })}
                variant="primary"
                style={styles.createCategoryButton}
              />
            </View>
          )}
        </View>
      </ScrollView>

      <HamburgerMenu
        visible={menuVisible}
        onClose={() => setMenuVisible(false)}
        onContentPress={() => {
          navigation.navigate('TeacherContent', { courseId });
        }}
        onActivitiesPress={() => {
          // Ya estamos en actividades
        }}
        onGroupsPress={() => {
          navigation.navigate('TeacherGroups', { courseId });
        }}
        onStudentsPress={() => {
          navigation.navigate('TeacherStudents', { courseId });
        }}
        onCategoriesPress={() => {
          navigation.navigate('TeacherCategories', { courseId });
        }}
        onGradesPress={undefined}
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
  header: {
    marginBottom: 24,
    padding: 20,
    borderRadius: 12,
    borderWidth: 1,
  },
  headerActions: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 8,
  },
  title: {
    fontSize: 28,
    fontWeight: '700',
    flex: 1,
  },
  createButton: {
    paddingHorizontal: 16,
    paddingVertical: 10,
  },
  subtitle: {
    fontSize: 16,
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
  emptyCategoryState: {
    borderRadius: 12,
    padding: 20,
    borderWidth: 1,
    borderStyle: 'dashed',
    alignItems: 'center',
  },
  emptyCategoryText: {
    fontSize: 14,
    textAlign: 'center',
  },
  activityCard: {
    borderRadius: 12,
    padding: 16,
    borderWidth: 1,
  },
  activityHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 8,
  },
  activityName: {
    fontSize: 18,
    fontWeight: '600',
    flex: 1,
  },
  activityActions: {
    flexDirection: 'row',
    gap: 8,
  },
  actionButton: {
    padding: 4,
  },
  actionIcon: {
    fontSize: 18,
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
  visibilityBadge: {
    fontSize: 12,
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
    marginBottom: 16,
    textAlign: 'center',
  },
  createCategoryButton: {
    paddingHorizontal: 24,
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
  loadingCategoryContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    padding: 20,
    gap: 12,
  },
  loadingCategoryText: {
    fontSize: 14,
  },
});

