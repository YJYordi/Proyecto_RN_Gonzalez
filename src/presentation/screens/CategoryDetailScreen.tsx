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
import { useAuth } from '../auth/AuthContext';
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
  const { userId } = useAuth();
  const container = DIContainer.getInstance();
  
  const [isTeacher, setIsTeacher] = useState<boolean>(false);
  
  const { category, loading: categoryLoading, error: categoryError } = useCategory(
    container.getCategoryByIdUseCase,
    categoryId
  );
  const { groups, loading: groupsLoading, error: groupsError, refresh: refreshGroups } = useGroupsByCategory(
    container.getGroupsByCategoryIdUseCase,
    categoryId
  );
  const { activities: allActivities, loading: activitiesLoading, error: activitiesError, refresh: refreshActivities } = useActivitiesByCategory(
    container.getActivitiesByCategoryIdUseCase,
    categoryId
  );
  
  // Filtrar actividades ocultas para estudiantes
  const activities = isTeacher 
    ? allActivities 
    : allActivities.filter((activity) => activity.visibility === true);
  
  const [groupMembersByGroup, setGroupMembersByGroup] = useState<{ [key: string]: string[] }>({});
  const [students, setStudents] = useState<any[]>([]);
  const [allCategoryContent, setAllCategoryContent] = useState<any[]>([]);
  const [contentLoading, setContentLoading] = useState(false);
  const [menuVisible, setMenuVisible] = useState(false);
  
  // Filtrar contenido no visible para estudiantes
  const categoryContent = isTeacher 
    ? allCategoryContent 
    : allCategoryContent.filter((c) => c.is_visible === true);

  const getContentIcon = (type: string) => {
    const icons: { [key: string]: string } = {
      file: '📄',
      url: '🔗',
      text: '📝',
    };
    return icons[type] || '📎';
  };

  const loadCategoryContent = useCallback(async () => {
    if (!categoryId) return;
    try {
      setContentLoading(true);
      const contents = await container.getContentsByCategoryIdUseCase.execute(categoryId);
      setAllCategoryContent(contents);
    } catch (error) {
      console.error('Error loading category content:', error);
      setAllCategoryContent([]);
    } finally {
      setContentLoading(false);
    }
  }, [categoryId, container]);

  // Verificar si el usuario es profesor o estudiante
  useEffect(() => {
    const checkUserRole = async () => {
      if (!userId || !courseId) return;
      
      try {
        const memberships = await container.getCourseMembershipsByCourseIdUseCase.execute(courseId);
        const userMembership = memberships.find((m) => m.user_id === userId);
        
        if (userMembership) {
          const role = userMembership.role;
          setIsTeacher(role === 'profesor' || role === 'teacher');
        } else {
          // Si no hay membresía, verificar si es el creador del curso
          const course = await container.getCourseByIdUseCase.execute(courseId);
          setIsTeacher(course?.creator_id === userId);
        }
      } catch (error) {
        console.error('Error checking user role:', error);
        setIsTeacher(false);
      }
    };

    checkUserRole();
  }, [userId, courseId, container]);

  // Recargar datos cuando se vuelve a la pantalla
  useFocusEffect(
    useCallback(() => {
      if (categoryId) {
        refreshGroups();
        refreshActivities();
        loadCategoryContent();
      }
      // eslint-disable-next-line react-hooks/exhaustive-deps
    }, [categoryId, loadCategoryContent])
  );

  // Cargar estudiantes del curso
  useEffect(() => {
    const loadStudents = async () => {
      try {
        const memberships = await container.getStudentsByCourseIdUseCase.execute(courseId);
        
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
          const memberships = await container.getGroupMembershipsByGroupIdUseCase.execute(group._id);
          membersMap[group._id] = memberships.map((m) => m.user_id);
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
          {/* Header with Back Button and Hamburger Menu */}
          <View
            style={[
              styles.headerRow,
              { backgroundColor: colors.surface, borderColor: colors.border },
            ]}
          >
            <TouchableOpacity
              style={styles.backButton}
              onPress={() => {
                if (isTeacher) {
                  navigation.navigate('TeacherCategories', { courseId });
                } else {
                  navigation.navigate('StudentCategories', { courseId });
                }
              }}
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
              {isTeacher && (
                <Button
                  title="Agregar Grupo"
                  onPress={() => {
                    // TODO: Implementar modal para crear grupo
                    navigation.navigate('TeacherGroups', { courseId });
                  }}
                  variant="primary"
                  style={styles.sectionButton}
                />
              )}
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
              {isTeacher && (
                <Button
                  title="Nueva Actividad"
                  onPress={() => navigation.navigate('CreateActivity', { categoryId })}
                  variant="primary"
                  style={styles.sectionButton}
                />
              )}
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

          {/* Content Section */}
          <View
            style={[
              styles.section,
              { backgroundColor: colors.surface, borderColor: colors.border },
            ]}
          >
            <View style={styles.sectionHeader}>
              <Text style={[styles.sectionTitle, { color: colors.text }]}>
                Contenido ({categoryContent.length})
              </Text>
            </View>

            {contentLoading ? (
              <View style={styles.loadingSection}>
                <ActivityIndicator size="small" color={colors.primary} />
                <Text style={[styles.loadingSectionText, { color: colors.textSecondary }]}>
                  Cargando contenido...
                </Text>
              </View>
            ) : categoryContent.length > 0 ? (
              <View style={styles.contentList}>
                {categoryContent.map((item) => (
                  <View
                    key={item._id}
                    style={[
                      styles.contentCard,
                      { backgroundColor: colors.card, borderColor: colors.border },
                    ]}
                  >
                    <View style={[styles.contentIcon, { backgroundColor: colors.inputBackground }]}>
                      <Text style={styles.contentIconText}>{getContentIcon(item.type)}</Text>
                    </View>
                    <View style={styles.contentDetails}>
                      <View style={styles.contentTitleRow}>
                        <Text style={[styles.contentTitle, { color: colors.text }]}>
                          {item.title}
                        </Text>
                        {!item.is_visible && (
                          <View style={[styles.hiddenBadge, { backgroundColor: colors.error + '20' }]}>
                            <Text style={[styles.hiddenBadgeText, { color: colors.error }]}>
                              Oculto
                            </Text>
                          </View>
                        )}
                      </View>
                      <Text
                        style={[styles.contentDescription, { color: colors.textSecondary }]}
                      >
                        {item.description || 'Sin descripción'}
                      </Text>
                      <View style={styles.contentMeta}>
                        <Text style={[styles.contentType, { color: colors.textSecondary }]}>
                          {item.type === 'file' ? 'Archivo' : item.type === 'url' ? 'URL' : 'Texto'}
                        </Text>
                        <Text style={[styles.contentDate, { color: colors.textSecondary }]}>
                          📅 {formatDate(item.created_at.toString())}
                        </Text>
                      </View>
                      {item.type === 'text' && (
                        <Text
                          style={[
                            styles.contentText,
                            { color: colors.text, backgroundColor: colors.inputBackground },
                          ]}
                        >
                          {item.content}
                        </Text>
                      )}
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
                  No hay contenido relacionado con esta categoría
                </Text>
              </View>
            )}
          </View>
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
            Alert.alert('Calificaciones', 'Funcionalidad pendiente');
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
  contentList: {
    gap: 12,
  },
  contentCard: {
    flexDirection: 'row',
    borderRadius: 12,
    padding: 16,
    borderWidth: 1,
    gap: 16,
    alignItems: 'flex-start',
  },
  contentIcon: {
    width: 60,
    height: 60,
    alignItems: 'center',
    justifyContent: 'center',
    borderRadius: 8,
  },
  contentIconText: {
    fontSize: 32,
  },
  contentDetails: {
    flex: 1,
    minWidth: 0, // Permite que el contenido se ajuste correctamente
  },
  contentTitleRow: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    marginBottom: 8,
    gap: 8,
  },
  contentTitle: {
    fontSize: 18,
    fontWeight: '600',
    flex: 1,
    flexShrink: 1,
  },
  hiddenBadge: {
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 12,
    alignSelf: 'flex-start',
  },
  hiddenBadgeText: {
    fontSize: 10,
    fontWeight: '600',
    textTransform: 'uppercase',
  },
  contentDescription: {
    fontSize: 14,
    marginBottom: 8,
    lineHeight: 20,
  },
  contentMeta: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    marginBottom: 8,
    flexWrap: 'wrap',
  },
  contentType: {
    fontSize: 12,
    textTransform: 'capitalize',
    fontWeight: '500',
  },
  contentDate: {
    fontSize: 12,
  },
  contentText: {
    fontSize: 14,
    marginTop: 8,
    lineHeight: 20,
    padding: 12,
    borderRadius: 8,
  },
});

