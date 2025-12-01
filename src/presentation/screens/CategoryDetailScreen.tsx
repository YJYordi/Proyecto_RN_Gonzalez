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
import { useCategory } from '../hooks/useCategories';
import { useGroupsByCategory } from '../hooks/useGroups';
import { useActivitiesByCategory } from '../hooks/useActivities';
import { DIContainer } from '../../di/container';
import { RootStackParamList } from '../navigation/types';

type NavigationProp = NativeStackNavigationProp<RootStackParamList>;
type RouteProp = {
  key: string;
  name: 'CategoryDetail';
  params: { categoryId: string; courseId: string };
};

export const CategoryDetailScreen: React.FC = () => {
  const route = useRoute<RouteProp>();
  const navigation = useNavigation<NavigationProp>();
  const { categoryId, courseId } = route.params;
  const { colors } = useTheme();
  const container = DIContainer.getInstance();
  
  const { category, loading: categoryLoading, error: categoryError } = useCategory(
    container.getCategoryByIdUseCase,
    categoryId
  );
  const { groups, loading: groupsLoading, error: groupsError, refresh: refreshGroups } = useGroupsByCategory(
    container.getGroupsByCategoryIdUseCase,
    categoryId
  );
  const { activities, loading: activitiesLoading, error: activitiesError, refresh: refreshActivities } = useActivitiesByCategory(
    container.getActivitiesByCategoryIdUseCase,
    categoryId
  );
  
  const [groupMembersByGroup, setGroupMembersByGroup] = useState<{ [key: string]: string[] }>({});
  const [students, setStudents] = useState<any[]>([]);
  const [menuVisible, setMenuVisible] = useState(false);
  const databaseService = container.getDatabaseService();

  // Recargar datos cuando se vuelve a la pantalla
  useFocusEffect(
    useCallback(() => {
      if (categoryId) {
        refreshGroups();
        refreshActivities();
      }
      // eslint-disable-next-line react-hooks/exhaustive-deps
    }, [categoryId]) // Solo dependemos de categoryId para evitar loops
  );

  // Cargar estudiantes del curso
  useEffect(() => {
    const loadStudents = async () => {
      try {
        const memberships = await databaseService.read('course_memberships', {
          course_id: courseId,
          role: 'estudiante',
        });
        
        const studentPromises = memberships.map(async (membership: any) => {
          try {
            const user = await container.getUserByAuthIdUseCase.execute(membership.user_id);
            return user;
          } catch (error) {
            console.error(`Error loading user ${membership.user_id}:`, error);
            return null;
          }
        });
        
        const studentResults = await Promise.all(studentPromises);
        const validStudents = studentResults.filter((student) => student !== null);
        setStudents(validStudents);
      } catch (error) {
        console.error('Error loading students:', error);
      }
    };
    
    if (courseId) {
      loadStudents();
    }
  }, [courseId]);

  // Cargar miembros de grupos
  useEffect(() => {
    const loadGroupMembers = async () => {
      const membersMap: { [key: string]: string[] } = {};
      
      for (const group of groups) {
        try {
          const memberships = await databaseService.read('group_memberships', { group_id: group._id });
          membersMap[group._id] = memberships.map((m: any) => m.user_id);
        } catch (error) {
          console.error(`Error loading members for group ${group._id}:`, error);
          membersMap[group._id] = [];
        }
      }
      
      setGroupMembersByGroup(membersMap);
    };
    
    if (groups.length > 0) {
      loadGroupMembers();
    }
  }, [groups]);

  const formatDate = (date: Date | string) => {
    const dateObj = date instanceof Date ? date : new Date(date);
    return dateObj.toLocaleDateString('es-ES', {
      year: 'numeric',
      month: 'long',
      day: 'numeric',
    });
  };

  if (categoryLoading) {
    return (
      <View style={[styles.container, { backgroundColor: colors.background }]}>
        <Navbar />
        <View style={styles.loadingContainer}>
          <ActivityIndicator size="large" color={colors.primary} />
          <Text style={[styles.loadingText, { color: colors.textSecondary }]}>
            Cargando categoría...
          </Text>
        </View>
      </View>
    );
  }

  if (categoryError || !category) {
    return (
      <View style={[styles.container, { backgroundColor: colors.background }]}>
        <Navbar />
        <View style={styles.errorContainer}>
          <Text style={[styles.errorText, { color: colors.error }]}>
            {categoryError || 'Categoría no encontrada'}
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
            onPress={() => navigation.navigate('TeacherCategories', { courseId })}
            activeOpacity={0.7}
          >
            <Text style={styles.backIcon}>←</Text>
            <Text style={[styles.backText, { color: colors.primary }]}>
              Volver a categorías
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
            <View style={styles.headerTop}>
              <Text style={[styles.title, { color: colors.text }]}>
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
            <Text style={[styles.subtitle, { color: colors.textSecondary }]}>
              Tamaño máximo por grupo: {category.max_group_size} estudiantes
            </Text>
          </View>

          {/* Groups Section */}
          <View
            style={[
              styles.section,
              { backgroundColor: colors.surface, borderColor: colors.border },
            ]}
          >
            <View style={styles.sectionHeader}>
              <Text style={[styles.sectionTitle, { color: colors.text }]}>
                Grupos ({groups.length})
              </Text>
              <Button
                title="Agregar Grupo"
                onPress={() => {
                  // TODO: Implementar modal para crear grupo
                  navigation.navigate('TeacherGroups', { courseId });
                }}
                variant="primary"
                style={styles.sectionButton}
              />
            </View>

            {groupsLoading ? (
              <View style={styles.loadingSection}>
                <ActivityIndicator size="small" color={colors.primary} />
                <Text style={[styles.loadingSectionText, { color: colors.textSecondary }]}>
                  Cargando grupos...
                </Text>
              </View>
            ) : groups.length > 0 ? (
              <View style={styles.groupsList}>
                {groups.map((group) => {
                  const memberIds = groupMembersByGroup[group._id] || [];
                  const memberCount = memberIds.length;
                  
                  return (
                    <View
                      key={group._id}
                      style={[
                        styles.groupCard,
                        { backgroundColor: colors.card, borderColor: colors.border },
                      ]}
                    >
                      <View style={styles.groupHeader}>
                        <Text style={[styles.groupName, { color: colors.text }]}>
                          {group.name}
                        </Text>
                        <View
                          style={[
                            styles.groupSizeBadge,
                            { backgroundColor: colors.primary },
                          ]}
                        >
                          <Text style={styles.groupSizeText}>
                            {memberCount}/{category.max_group_size}
                          </Text>
                        </View>
                      </View>
                      <Text style={[styles.groupDate, { color: colors.textSecondary }]}>
                        📅 Creado el {formatDate(group.created_at)}
                      </Text>
                      {memberCount > 0 && (
                        <View style={styles.membersPreview}>
                          <Text style={[styles.membersPreviewText, { color: colors.textSecondary }]}>
                            Miembros: {memberCount} estudiante{memberCount !== 1 ? 's' : ''}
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
                  styles.emptySection,
                  { backgroundColor: colors.card, borderColor: colors.border },
                ]}
              >
                <Text style={[styles.emptySectionText, { color: colors.textSecondary }]}>
                  No hay grupos en esta categoría
                </Text>
              </View>
            )}
          </View>

          {/* Activities Section */}
          <View
            style={[
              styles.section,
              { backgroundColor: colors.surface, borderColor: colors.border },
            ]}
          >
            <View style={styles.sectionHeader}>
              <Text style={[styles.sectionTitle, { color: colors.text }]}>
                Actividades ({activities.length})
              </Text>
              <Button
                title="Nueva Actividad"
                onPress={() => navigation.navigate('CreateActivity', { categoryId })}
                variant="primary"
                style={styles.sectionButton}
              />
            </View>

            {activitiesLoading ? (
              <View style={styles.loadingSection}>
                <ActivityIndicator size="small" color={colors.primary} />
                <Text style={[styles.loadingSectionText, { color: colors.textSecondary }]}>
                  Cargando actividades...
                </Text>
              </View>
            ) : activities.length > 0 ? (
              <View style={styles.activitiesList}>
                {activities.map((activity) => (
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
                      {activity.visibility && (
                        <View
                          style={[
                            styles.visibilityBadge,
                            { backgroundColor: colors.success + '20' },
                          ]}
                        >
                          <Text style={[styles.visibilityBadgeText, { color: colors.success }]}>
                            👁️ Visible
                          </Text>
                        </View>
                      )}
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
                    </View>
                  </View>
                ))}
              </View>
            ) : (
              <View
                style={[
                  styles.emptySection,
                  { backgroundColor: colors.card, borderColor: colors.border },
                ]}
              >
                <Text style={[styles.emptySectionText, { color: colors.textSecondary }]}>
                  No hay actividades en esta categoría
                </Text>
              </View>
            )}
          </View>
        </View>
      </ScrollView>

      <HamburgerMenu
        visible={menuVisible}
        onClose={() => setMenuVisible(false)}
        onContentPress={() => navigation.navigate('TeacherContent', { courseId })}
        onActivitiesPress={() => navigation.navigate('TeacherActivities', { courseId })}
        onGroupsPress={() => navigation.navigate('TeacherGroups', { courseId })}
        onCategoriesPress={() => navigation.navigate('TeacherCategories', { courseId })}
        onGradesPress={() => Alert.alert('Calificaciones', 'Funcionalidad pendiente')}
        onStudentsPress={() => navigation.navigate('TeacherStudents', { courseId })}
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
  header: {
    marginBottom: 24,
  },
  headerTop: {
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
  methodBadge: {
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 16,
  },
  methodBadgeText: {
    fontSize: 12,
    fontWeight: '600',
  },
  subtitle: {
    fontSize: 16,
  },
  section: {
    borderRadius: 16,
    padding: 20,
    marginBottom: 20,
    borderWidth: 1,
  },
  sectionHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 16,
    flexWrap: 'wrap',
    gap: 12,
  },
  sectionTitle: {
    fontSize: 20,
    fontWeight: '700',
    flex: 1,
  },
  sectionButton: {
    paddingHorizontal: 16,
    paddingVertical: 10,
  },
  groupsList: {
    gap: 12,
  },
  groupCard: {
    borderRadius: 12,
    padding: 16,
    borderWidth: 1,
  },
  groupHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 8,
  },
  groupName: {
    fontSize: 18,
    fontWeight: '600',
    flex: 1,
  },
  groupSizeBadge: {
    paddingHorizontal: 12,
    paddingVertical: 4,
    borderRadius: 12,
  },
  groupSizeText: {
    color: '#FFFFFF',
    fontSize: 12,
    fontWeight: '600',
  },
  groupDate: {
    fontSize: 12,
    marginBottom: 8,
  },
  membersPreview: {
    marginTop: 8,
    paddingTop: 8,
    borderTopWidth: 1,
    borderTopColor: '#E0E0E0',
  },
  membersPreviewText: {
    fontSize: 12,
  },
  activitiesList: {
    gap: 12,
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
    flexWrap: 'wrap',
    gap: 8,
  },
  activityName: {
    fontSize: 18,
    fontWeight: '600',
    flex: 1,
  },
  visibilityBadge: {
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 8,
  },
  visibilityBadgeText: {
    fontSize: 10,
    fontWeight: '600',
  },
  activityDescription: {
    fontSize: 14,
    marginBottom: 12,
    lineHeight: 20,
  },
  activityMeta: {
    flexDirection: 'row',
    gap: 12,
    flexWrap: 'wrap',
  },
  activityDuration: {
    fontSize: 12,
  },
  activityDate: {
    fontSize: 12,
  },
  emptySection: {
    borderRadius: 12,
    padding: 20,
    borderWidth: 1,
    borderStyle: 'dashed',
    alignItems: 'center',
  },
  emptySectionText: {
    fontSize: 14,
    textAlign: 'center',
  },
  loadingSection: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    padding: 20,
    gap: 12,
  },
  loadingSectionText: {
    fontSize: 14,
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
});

