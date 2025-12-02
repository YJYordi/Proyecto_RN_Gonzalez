import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  ActivityIndicator,
} from 'react-native';
import { useRoute, useNavigation, useFocusEffect } from '@react-navigation/native';
import { Alert } from 'react-native';
import { NativeStackNavigationProp } from '@react-navigation/native-stack';
import { Navbar } from '../components/Navbar';
import { HamburgerMenu } from '../components/HamburgerMenu';
import { Button } from '../components/Button';
import { useTheme } from '../hooks/ThemeContext';
import { useCourse } from '../hooks/useCourse';
import { useCategoriesByCourse } from '../hooks/useCategories';
import { DIContainer } from '../../di/container';
import { RootStackParamList } from '../navigation/types';
import { useCallback } from 'react';

type NavigationProp = NativeStackNavigationProp<RootStackParamList>;
type RouteProp = {
  key: string;
  name: 'TeacherCategories';
  params: { courseId: string };
};

export const TeacherCategoriesScreen: React.FC = () => {
  const route = useRoute<RouteProp>();
  const navigation = useNavigation<NavigationProp>();
  const { courseId } = route.params;
  const { colors } = useTheme();
  const container = DIContainer.getInstance();
  
  const { course, loading: courseLoading, error: courseError } = useCourse(
    container.getCourseByIdUseCase,
    courseId
  );
  const { categories, loading: categoriesLoading, error: categoriesError, refresh } = useCategoriesByCourse(
    container.getCategoriesByCourseIdUseCase,
    courseId
  );
  const [menuVisible, setMenuVisible] = useState(false);
  const [deletingCategoryId, setDeletingCategoryId] = useState<string | null>(null);

  // Recargar datos cuando se vuelve a la pantalla
  useFocusEffect(
    useCallback(() => {
      if (courseId) {
        refresh();
      }
      // eslint-disable-next-line react-hooks/exhaustive-deps
    }, [courseId]) // Solo dependemos de courseId para evitar loops
  );

  const handleDeleteCategory = (categoryId: string, categoryName: string) => {
    Alert.alert(
      'Confirmar eliminación',
      `¿Estás seguro de que deseas eliminar la categoría "${categoryName}"?\n\nEsta acción eliminará permanentemente:\n• Todos los grupos de esta categoría\n• Todas las actividades de esta categoría\n• Todo el contenido relacionado\n\nEsta acción no se puede deshacer.`,
      [
        { text: 'Cancelar', style: 'cancel' },
        {
          text: 'Eliminar',
          style: 'destructive',
          onPress: async () => {
            try {
              setDeletingCategoryId(categoryId);
              await container.deleteCategoryUseCase.execute(categoryId);
              Alert.alert('Éxito', 'Categoría eliminada exitosamente');
              refresh();
            } catch (error: any) {
              console.error('Error deleting category:', error);
              Alert.alert('Error', error?.message || 'No se pudo eliminar la categoría');
            } finally {
              setDeletingCategoryId(null);
            }
          },
        },
      ]
    );
  };

  if (courseLoading || categoriesLoading) {
    return (
      <View style={[styles.container, { backgroundColor: colors.background }]}>
        <Navbar />
        <View style={styles.loadingContainer}>
          <ActivityIndicator size="large" color={colors.primary} />
          <Text style={[styles.loadingText, { color: colors.textSecondary }]}>
            Cargando categorías...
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
                Categorías del Curso
              </Text>
              <Button
                title="Nueva Categoría"
                onPress={() => navigation.navigate('CreateCategory', { courseId })}
                variant="primary"
                style={styles.createButton}
              />
            </View>
            <Text style={[styles.subtitle, { color: colors.textSecondary }]}>
              {course.name}
            </Text>
          </View>

          {/* Categories List */}
          {categories.length > 0 ? (
            <View style={styles.categoriesGrid}>
              {categories.map((category) => (
                <View
                  key={category._id}
                  style={[
                    styles.categoryCard,
                    { backgroundColor: colors.surface, borderColor: colors.border },
                  ]}
                >
                  <TouchableOpacity
                    onPress={() => navigation.navigate('CategoryDetail', { categoryId: category._id, courseId })}
                    activeOpacity={0.7}
                    style={styles.categoryCardContent}
                  >
                    <View style={styles.categoryCardHeader}>
                      <Text style={[styles.categoryName, { color: colors.text }]}>
                        {category.name}
                      </Text>
                      <View
                        style={[
                          styles.methodBadge,
                          {
                            backgroundColor: category.grouping_method
                              ? colors.info + '20'
                              : colors.success + '20',
                          },
                        ]}
                      >
                        <Text
                          style={[
                            styles.methodBadgeText,
                            {
                              color: category.grouping_method ? colors.info : colors.success,
                            },
                          ]}
                        >
                          {category.grouping_method ? '🔀 Aleatorio' : '👥 Autoinscripción'}
                        </Text>
                      </View>
                    </View>
                    <View style={styles.categoryInfo}>
                      <Text style={[styles.categoryInfoText, { color: colors.textSecondary }]}>
                        📦 Tamaño máximo: {category.max_group_size} estudiantes
                      </Text>
                    </View>
                  </TouchableOpacity>
                  <TouchableOpacity
                    style={[styles.deleteButton, { backgroundColor: colors.error + '20' }]}
                    onPress={() => handleDeleteCategory(category._id, category.name)}
                    disabled={deletingCategoryId === category._id}
                    activeOpacity={0.7}
                  >
                    <Text style={[styles.deleteButtonText, { color: colors.error }]}>
                      {deletingCategoryId === category._id ? 'Eliminando...' : '🗑️ Eliminar'}
                    </Text>
                  </TouchableOpacity>
                </View>
              ))}
            </View>
          ) : (
            <View
              style={[
                styles.emptyState,
                { backgroundColor: colors.surface, borderColor: colors.border },
              ]}
            >
              <Text style={[styles.emptyIcon]}>📁</Text>
              <Text style={[styles.emptyTitle, { color: colors.text }]}>
                No hay categorías creadas
              </Text>
              <Text style={[styles.emptyText, { color: colors.textSecondary }]}>
                Crea una categoría para organizar grupos y actividades
              </Text>
              <Button
                title="Crear Primera Categoría"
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
          // Ya estamos en categorías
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
    flexWrap: 'wrap',
    gap: 12,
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
  categoriesGrid: {
    gap: 16,
  },
  categoryCard: {
    borderRadius: 16,
    borderWidth: 1,
    overflow: 'hidden',
  },
  categoryCardContent: {
    padding: 20,
  },
  categoryCardHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 12,
    flexWrap: 'wrap',
    gap: 8,
  },
  categoryName: {
    fontSize: 20,
    fontWeight: '700',
    flex: 1,
  },
  methodBadge: {
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 16,
  },
  methodBadgeText: {
    fontSize: 12,
    fontWeight: '600',
  },
  categoryInfo: {
    marginTop: 8,
  },
  categoryInfoText: {
    fontSize: 14,
  },
  emptyState: {
    borderRadius: 16,
    padding: 40,
    alignItems: 'center',
    borderWidth: 2,
    borderStyle: 'dashed',
  },
  emptyIcon: {
    fontSize: 64,
    marginBottom: 16,
  },
  emptyTitle: {
    fontSize: 20,
    fontWeight: '700',
    marginBottom: 8,
    textAlign: 'center',
  },
  emptyText: {
    fontSize: 16,
    textAlign: 'center',
    marginBottom: 24,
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
  deleteButton: {
    paddingVertical: 12,
    paddingHorizontal: 16,
    alignItems: 'center',
    borderTopWidth: 1,
    borderTopColor: '#E0E0E0',
  },
  deleteButtonText: {
    fontSize: 14,
    fontWeight: '600',
  },
});

