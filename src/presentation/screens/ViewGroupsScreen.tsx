import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  Alert,
  ActivityIndicator,
} from 'react-native';
import { useRoute, useNavigation, useFocusEffect } from '@react-navigation/native';
import { NativeStackNavigationProp } from '@react-navigation/native-stack';
import { Navbar } from '../components/Navbar';
import { HamburgerMenu } from '../components/HamburgerMenu';
import { Button } from '../components/Button';
import { useTheme } from '../hooks/ThemeContext';
import { useCourse } from '../hooks/useCourse';
import { useCategoriesByCourse } from '../hooks/useCategories';
import { useGroupsByCategory } from '../hooks/useGroups';
import { DIContainer } from '../../di/container';
import { RootStackParamList } from '../navigation/types';
import { useAuth } from '../auth/AuthContext';

type NavigationProp = NativeStackNavigationProp<RootStackParamList>;
type RouteProp = {
  key: string;
  name: 'ViewGroups';
  params: { courseId: string };
};

export const ViewGroupsScreen: React.FC = () => {
  const route = useRoute<RouteProp>();
  const navigation = useNavigation<NavigationProp>();
  const { courseId } = route.params;
  const { colors } = useTheme();
  const { userId } = useAuth(); // userId del contexto es el auth_id
  const container = DIContainer.getInstance();
  
  const { course, loading: courseLoading, error: courseError } = useCourse(
    container.getCourseByIdUseCase,
    courseId
  );
  const { categories, loading: categoriesLoading, error: categoriesError } = useCategoriesByCourse(
    container.getCategoriesByCourseIdUseCase,
    courseId
  );
  
  const [groupsByCategory, setGroupsByCategory] = useState<{ [key: string]: any[] }>({});
  const [groupMembersByGroup, setGroupMembersByGroup] = useState<{ [key: string]: string[] }>({});
  const [groupMemberNames, setGroupMemberNames] = useState<{ [key: string]: string[] }>({});
  const [loadingGroups, setLoadingGroups] = useState<{ [key: string]: boolean }>({});
  const [menuVisible, setMenuVisible] = useState(false);
  
  // currentStudentId debe ser el auth_id del usuario logueado
  const currentStudentId = userId || '';
  const databaseService = container.getDatabaseService();
  
  // Función para cargar grupos y miembros
  const loadAllGroups = React.useCallback(async () => {
    if (categories.length > 0) {
      const loadGroupsInternal = async () => {
        const groupsMap: { [key: string]: any[] } = {};
        const membersMap: { [key: string]: string[] } = {};
        const loadingMap: { [key: string]: boolean } = {};
        
        for (const category of categories) {
          loadingMap[category._id] = true;
          try {
            if (__DEV__) {
              console.log(`🔍 Buscando grupos para categoría: "${category.name}" (ID: ${category._id})`);
            }
            
            const groups = await container.getGroupsByCategoryIdUseCase.execute(category._id);
            groupsMap[category._id] = groups;
            
            if (__DEV__) {
              console.log(`✅ Categoría "${category.name}": ${groups.length} grupos encontrados`);
              if (groups.length === 0) {
                console.log(`⚠️ No se encontraron grupos para la categoría "${category.name}" (ID: ${category._id})`);
                console.log(`   Verifica que existan grupos con category_id = "${category._id}" en la tabla groups`);
              }
            }
            
            // Cargar miembros de cada grupo y sus nombres
            const namesMap: { [key: string]: string[] } = {};
            for (const group of groups) {
              try {
                const memberships = await container.groupMembershipRepository.getByGroupId(group._id);
                membersMap[group._id] = memberships.map((m) => m.user_id);
                
                // Cargar nombres de los miembros
                const memberNames: string[] = [];
                for (const membership of memberships) {
                  try {
                    const user = await container.getUserByAuthIdUseCase.execute(membership.user_id);
                    if (user) {
                      memberNames.push(user.name);
                    }
                  } catch (error) {
                    console.error(`Error loading user ${membership.user_id}:`, error);
                  }
                }
                namesMap[group._id] = memberNames;
                
                if (__DEV__) {
                  console.log(`  Grupo "${group.name}": ${memberships.length} miembros`);
                }
              } catch (error) {
                console.error(`Error loading members for group ${group._id}:`, error);
                membersMap[group._id] = [];
                namesMap[group._id] = [];
              }
            }
            
            setGroupMemberNames((prev) => ({
              ...prev,
              ...namesMap,
            }));
          } catch (error) {
            console.error(`Error loading groups for category ${category._id}:`, error);
            groupsMap[category._id] = [];
          } finally {
            loadingMap[category._id] = false;
          }
        }
        
        setGroupsByCategory(groupsMap);
        setGroupMembersByGroup(membersMap);
        setLoadingGroups(loadingMap);
      };
      
      loadGroupsInternal();
    }
  }, [categories, container]);

  // Recargar cuando se vuelve a la pantalla
  useFocusEffect(
    React.useCallback(() => {
      if (categories.length > 0) {
        loadAllGroups();
      }
    }, [categories, loadAllGroups])
  );

  const formatDate = (dateString: string) => {
    const date = new Date(dateString);
    return date.toLocaleDateString('es-ES', {
      year: 'numeric',
      month: 'long',
      day: 'numeric',
    });
  };

  const handleJoinGroup = async (categoryId: string, groupId: string) => {
    if (!currentStudentId) {
      Alert.alert('Error', 'Debes iniciar sesión para unirte a un grupo');
      return;
    }

    const category = categories.find((c) => c._id === categoryId);
    if (!category) return;

    const groups = groupsByCategory[categoryId] || [];
    const group = groups.find((g) => g._id === groupId);
    if (!group) return;

    // Si es aleatorio, no se puede unir manualmente
    if (category.grouping_method === true) {
      Alert.alert(
        'Info',
        'Los grupos en esta categoría se asignan automáticamente.'
      );
      return;
    }

    const groupMembers = groupMembersByGroup[groupId] || [];
    const memberCount = groupMembers.length;
    const maxSize = category.max_group_size || 999;
    
    if (memberCount >= maxSize) {
      Alert.alert('Info', 'Este grupo está lleno.');
      return;
    }

    // Verificar si el usuario ya está en algún grupo de esta categoría
    let userInGroup: any = null;
    let userMembershipId: string | null = null;
    for (const g of groups) {
      const members = groupMembersByGroup[g._id] || [];
      if (members.includes(currentStudentId)) {
        userInGroup = g;
        // Obtener el ID de la membresía para poder eliminarla
        try {
          const memberships = await databaseService.read('group_memberships', {
            group_id: g._id,
            user_id: currentStudentId,
          });
          if (memberships.length > 0) {
            userMembershipId = (memberships[0] as any)._id;
          }
        } catch (error) {
          console.error('Error getting membership ID:', error);
        }
        break;
      }
    }

    if (userInGroup) {
      Alert.alert(
        'Confirmar',
        `Ya estás en ${userInGroup.name}. ¿Deseas cambiarte a este grupo?`,
        [
          { text: 'Cancelar', style: 'cancel' },
          {
            text: 'Cambiar',
            onPress: async () => {
              try {
                // Eliminar membresía del grupo anterior
                if (userMembershipId) {
                  await container.groupMembershipRepository.delete(userMembershipId);
                }
                
                // Crear nueva membresía usando el caso de uso
                await container.joinGroupUseCase.execute(groupId, currentStudentId);
                
                Alert.alert('Éxito', '¡Te has unido exitosamente al grupo!');
                
                // Recargar grupos y miembros para actualizar la vista
                await reloadGroupsForCategory(categoryId);
              } catch (error) {
                const errorMessage = error instanceof Error ? error.message : 'No se pudo unir al grupo';
                Alert.alert('Error', errorMessage);
              }
            },
          },
        ]
      );
    } else {
      try {
        // Crear nueva membresía usando el caso de uso
        await container.joinGroupUseCase.execute(groupId, currentStudentId);
        
        Alert.alert('Éxito', '¡Te has unido exitosamente al grupo!');
        
                // Recargar miembros
                const updatedMemberships = await container.groupMembershipRepository.getByGroupId(groupId);
                setGroupMembersByGroup((prev) => ({
                  ...prev,
                  [groupId]: updatedMemberships.map((m) => m.user_id),
                }));
                
                // Recargar todos los grupos para actualizar la vista
                await reloadGroupsForCategory(categoryId);
              } catch (error) {
                const errorMessage = error instanceof Error ? error.message : 'No se pudo unir al grupo';
                Alert.alert('Error', errorMessage);
              }
    }
  };

  const handleLeaveGroup = async (categoryId: string, groupId: string) => {
    if (!currentStudentId) {
      Alert.alert('Error', 'Debes iniciar sesión para salir de un grupo');
      return;
    }

    const category = categories.find((c) => c._id === categoryId);
    if (!category) return;

    // Solo permitir salir de grupos en categorías de autoinscripción
    if (category.grouping_method === true) {
      Alert.alert(
        'Info',
        'No puedes salir de grupos asignados automáticamente.'
      );
      return;
    }

    Alert.alert(
      'Confirmar',
      '¿Estás seguro de que deseas salir de este grupo?',
      [
        { text: 'Cancelar', style: 'cancel' },
        {
          text: 'Salir',
          style: 'destructive',
          onPress: async () => {
            try {
              await container.leaveGroupUseCase.execute(groupId, currentStudentId);
              
              Alert.alert('Éxito', 'Has salido del grupo exitosamente');
              
              // Recargar grupos y miembros para mostrar los grupos disponibles nuevamente
              await reloadGroupsForCategory(categoryId);
            } catch (error) {
              const errorMessage = error instanceof Error ? error.message : 'No se pudo salir del grupo';
              Alert.alert('Error', errorMessage);
            }
          },
        },
      ]
    );
  };

  const reloadGroupsForCategory = async (categoryId: string) => {
    try {
      // Recargar grupos de la categoría
      const groups = await container.getGroupsByCategoryIdUseCase.execute(categoryId);
      setGroupsByCategory((prev) => ({
        ...prev,
        [categoryId]: groups,
      }));

      // Recargar miembros de cada grupo y sus nombres
      const membersMap: { [key: string]: string[] } = {};
      const namesMap: { [key: string]: string[] } = {};
      for (const group of groups) {
        try {
          const memberships = await container.groupMembershipRepository.getByGroupId(group._id);
          membersMap[group._id] = memberships.map((m) => m.user_id);
          
          // Cargar nombres de los miembros
          const memberNames: string[] = [];
          for (const membership of memberships) {
            try {
              const user = await container.getUserByAuthIdUseCase.execute(membership.user_id);
              if (user) {
                memberNames.push(user.name);
              }
            } catch (error) {
              console.error(`Error loading user ${membership.user_id}:`, error);
            }
          }
          namesMap[group._id] = memberNames;
        } catch (error) {
          console.error(`Error loading members for group ${group._id}:`, error);
          membersMap[group._id] = [];
          namesMap[group._id] = [];
        }
      }
      
      setGroupMembersByGroup((prev) => ({
        ...prev,
        ...membersMap,
      }));
      
      setGroupMemberNames((prev) => ({
        ...prev,
        ...namesMap,
      }));
    } catch (error) {
      console.error(`Error reloading groups for category ${categoryId}:`, error);
    }
  };

  if (courseLoading || categoriesLoading) {
    return (
      <View style={[styles.container, { backgroundColor: colors.background }]}>
        <Navbar />
        <View style={styles.loadingContainer}>
          <ActivityIndicator size="large" color={colors.primary} />
          <Text style={[styles.loadingText, { color: colors.textSecondary }]}>
            Cargando grupos...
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
            <Text style={[styles.title, { color: colors.text }]}>Grupos Disponibles</Text>
            <Text style={[styles.subtitle, { color: colors.textSecondary }]}>
              Selecciona un grupo según la categoría
            </Text>
          </View>

          {/* Categories with Groups */}
          {categories.length > 0 ? (
            <View style={styles.categoriesSection}>
              {categories.map((category) => {
                const groups = groupsByCategory[category._id] || [];
                const isLoading = loadingGroups[category._id];
                const isSelfAssigned = category.grouping_method === false;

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
                          {
                            backgroundColor: isSelfAssigned
                              ? colors.success + '20'
                              : colors.info + '20',
                          },
                        ]}
                      >
                        <Text
                          style={[
                            styles.categoryBadgeText,
                            {
                              color: isSelfAssigned ? colors.success : colors.info,
                            },
                          ]}
                        >
                          {isSelfAssigned ? '👥 Autoinscripción' : '🔀 Aleatorio'}
                        </Text>
                      </View>
                    </View>

                    {/* Grouping Info Banner */}
                    <View
                      style={[
                        styles.infoBanner,
                        {
                          backgroundColor: isSelfAssigned
                            ? (colors.success || colors.tertiary) + '20'
                            : (colors.warning || colors.tertiary) + '20',
                          borderColor: isSelfAssigned ? (colors.success || colors.tertiary) : (colors.warning || colors.tertiary),
                        },
                      ]}
                    >
                      <Text style={styles.infoIcon}>
                        {isSelfAssigned ? '✓' : '⚠'}
                      </Text>
                      <Text
                          style={[
                            styles.infoText,
                            {
                              color: isSelfAssigned ? (colors.success || colors.tertiary) : (colors.warning || colors.tertiary),
                            },
                          ]}
                      >
                        {isSelfAssigned
                          ? 'Puedes unirte a cualquier grupo disponible (Autoinscripción)'
                          : 'Los grupos se forman automáticamente. Contacta al profesor si necesitas cambios.'}
                      </Text>
                    </View>

                    {/* Groups List */}
                    {isLoading ? (
                      <View style={styles.loadingCategoryContainer}>
                        <ActivityIndicator size="small" color={colors.primary} />
                        <Text style={[styles.loadingCategoryText, { color: colors.textSecondary }]}>
                          Cargando grupos...
                        </Text>
                      </View>
                    ) : groups.length > 0 ? (
                      // Para autoinscripción: mostrar solo el grupo del usuario si está en uno, sino todos los disponibles
                      // Para aleatorio: mostrar el grupo del usuario si está en uno
                      (() => {
                        let groupsToShow = groups;
                        
                        // Si es categoría aleatoria, mostrar el grupo del usuario si está en uno
                        if (!isSelfAssigned) {
                          // Buscar el grupo del usuario en todos los grupos de la categoría
                          const userGroup = groups.find((group) => {
                            const groupMembers = groupMembersByGroup[group._id] || [];
                            const isMember = groupMembers.includes(currentStudentId);
                            
                            if (__DEV__) {
                              console.log(`🔍 Verificando grupo "${group.name}" (ID: ${group._id}):`);
                              console.log(`   Miembros: ${groupMembers.length}`);
                              console.log(`   currentStudentId: ${currentStudentId}`);
                              console.log(`   Es miembro: ${isMember}`);
                            }
                            
                            return isMember;
                          });
                          
                          // Si el usuario está en un grupo, mostrarlo
                          if (userGroup) {
                            groupsToShow = [userGroup];
                            if (__DEV__) {
                              console.log(`✅ Usuario está en grupo aleatorio: "${userGroup.name}"`);
                            }
                          } else {
                            // Si no está en ningún grupo, no mostrar nada (grupos aleatorios se asignan automáticamente)
                            groupsToShow = [];
                            if (__DEV__) {
                              console.log(`⚠️ Usuario no está en ningún grupo aleatorio de la categoría "${category.name}"`);
                            }
                          }
                        } else {
                          // Si es autoinscripción, verificar si el usuario está en algún grupo
                          const userGroup = groups.find((group) => {
                            const groupMembers = groupMembersByGroup[group._id] || [];
                            return groupMembers.includes(currentStudentId);
                          });
                          
                          // Si el usuario está en un grupo, solo mostrar ese grupo
                          if (userGroup) {
                            groupsToShow = [userGroup];
                          }
                          // Si no está en ningún grupo, mostrar todos los grupos disponibles (groupsToShow ya tiene todos)
                        }
                        
                        // Si no hay grupos para mostrar, retornar mensaje vacío
                        if (groupsToShow.length === 0) {
                          return (
                            <View
                              style={[
                                styles.emptyCategoryState,
                                { backgroundColor: colors.card, borderColor: colors.border },
                              ]}
                            >
                              <Text style={[styles.emptyCategoryText, { color: colors.textSecondary }]}>
                                {isSelfAssigned
                                  ? 'No hay grupos creados en esta categoría aún.'
                                  : 'No hay grupos disponibles. Los grupos se asignan automáticamente.'}
                              </Text>
                            </View>
                          );
                        }
                        
                        // Debug: log para ver qué grupos hay
                        if (__DEV__) {
                          console.log(`Categoría "${category.name}" (autoinscripción: ${isSelfAssigned}):`);
                          console.log(`  Total grupos: ${groups.length}`);
                          console.log(`  Grupos a mostrar: ${groupsToShow.length}`);
                          console.log(`  currentStudentId: ${currentStudentId}`);
                          groupsToShow.forEach((group) => {
                            const members = groupMembersByGroup[group._id] || [];
                            const count = members.length;
                            const max = category.max_group_size || 999;
                            const full = count >= max;
                            const isMember = members.includes(currentStudentId);
                            console.log(`  - ${group.name}: ${count}/${max} miembros, lleno: ${full}, es miembro: ${isMember}`);
                          });
                        }
                        
                        return (
                          <View style={styles.groupsList}>
                            {groupsToShow.map((group) => {
                              const groupMembers = groupMembersByGroup[group._id] || [];
                              const memberCount = groupMembers.length;
                              const maxSize = category.max_group_size || 999;
                              const isFull = memberCount >= maxSize;
                              const userIsMember = groupMembers.includes(currentStudentId);
                              const canJoin = !isFull && !userIsMember && isSelfAssigned;

                              return (
                                <View
                                  key={group._id}
                              style={[
                                styles.groupCard,
                                {
                                  backgroundColor: colors.card,
                                  borderColor: isFull
                                    ? colors.border
                                    : userIsMember
                                    ? colors.primary
                                    : colors.border,
                                  opacity: isFull ? 0.7 : 1,
                                },
                                userIsMember && { borderWidth: 2 },
                              ]}
                                >
                                  <View style={styles.groupInfo}>
                                <View style={styles.groupNameRow}>
                                  <Text style={[styles.groupName, { color: colors.text }]}>
                                    {group.name}
                                  </Text>
                                  {userIsMember && (
                                    <View
                                      style={[
                                        styles.myGroupBadge,
                                        { backgroundColor: colors.primary },
                                      ]}
                                    >
                                      <Text style={styles.myGroupBadgeText}>Mi grupo</Text>
                                    </View>
                                  )}
                                </View>
                                <View style={styles.groupMeta}>
                                  <Text style={[styles.groupMembers, { color: colors.textSecondary }]}>
                                    👥 {memberCount}/{maxSize} miembros
                                  </Text>
                                </View>
                                {group.created_at && (
                                  <Text style={[styles.groupDate, { color: colors.textSecondary }]}>
                                    📅 {formatDate(group.created_at)}
                                  </Text>
                                )}
                                {memberCount > 0 && groupMemberNames[group._id] && groupMemberNames[group._id].length > 0 && (
                                  <View style={styles.membersList}>
                                    <Text style={[styles.membersListTitle, { color: colors.textSecondary }]}>
                                      Miembros:
                                    </Text>
                                    <Text style={[styles.membersListText, { color: colors.textSecondary }]}>
                                      {groupMemberNames[group._id].join(', ')}
                                    </Text>
                                  </View>
                                )}
                                {isFull && (
                                  <View style={[styles.fullBadge, { backgroundColor: colors.error }]}>
                                    <Text style={styles.fullBadgeText}>Lleno</Text>
                                  </View>
                                )}
                                  </View>
                                  {canJoin ? (
                      <Button
                        title="Unirse al grupo"
                        onPress={() => handleJoinGroup(category._id, group._id)}
                        variant="primary"
                        style={styles.joinButton}
                      />
                    ) : userIsMember ? (
                      <View style={styles.memberActions}>
                        <View
                          style={[
                            styles.alreadyInGroupBadge,
                            { backgroundColor: (colors.success || colors.tertiary) + '20' },
                          ]}
                        >
                          <Text style={[styles.alreadyInGroupText, { color: colors.success || colors.tertiary }]}>
                            ✓ Ya estás en este grupo
                          </Text>
                        </View>
                        {isSelfAssigned && (
                          <Button
                            title="Salir del grupo"
                            onPress={() => handleLeaveGroup(category._id, group._id)}
                            variant="secondary"
                            style={styles.leaveButton}
                          />
                        )}
                      </View>
                    ) : !isSelfAssigned ? (
                      <View
                        style={[
                          styles.autoAssignmentBadge,
                          { backgroundColor: (colors.primary || colors.secondary) + '20' },
                        ]}
                      >
                        <Text style={[styles.autoAssignmentText, { color: colors.primary || colors.secondary }]}>
                          Asignación automática
                        </Text>
                      </View>
                    ) : (
                      <View
                        style={[
                          styles.fullGroupBadge,
                          { backgroundColor: colors.error + '20' },
                        ]}
                      >
                        <Text style={[styles.fullGroupText, { color: colors.error }]}>
                          Grupo lleno
                        </Text>
                      </View>
                    )}
                                  </View>
                                );
                              })}
                                </View>
                              );
                            })()
                    ) : (
                      <View
                        style={[
                          styles.emptyCategoryState,
                          { backgroundColor: colors.card, borderColor: colors.border },
                        ]}
                      >
                        <Text style={[styles.emptyCategoryText, { color: colors.textSecondary }]}>
                          No hay grupos creados en esta categoría aún.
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
                No hay categorías disponibles.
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
          // Ya estamos en grupos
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
    flexWrap: 'wrap',
    gap: 8,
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
  infoBanner: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    padding: 16,
    borderRadius: 12,
    borderWidth: 2,
    marginBottom: 16,
  },
  infoIcon: {
    fontSize: 20,
  },
  infoText: {
    flex: 1,
    fontSize: 14,
    lineHeight: 20,
  },
  groupsList: {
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
  groupCard: {
    borderRadius: 16,
    padding: 24,
    borderWidth: 1,
    gap: 16,
  },
  groupInfo: {
    flex: 1,
  },
  groupNameRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    marginBottom: 12,
    flexWrap: 'wrap',
  },
  groupName: {
    fontSize: 20,
    fontWeight: '700',
  },
  myGroupBadge: {
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 12,
  },
  myGroupBadgeText: {
    color: '#FFFFFF',
    fontSize: 11,
    fontWeight: '600',
  },
  groupMeta: {
    flexDirection: 'row',
    gap: 20,
    marginBottom: 8,
  },
  groupMembers: {
    fontSize: 14,
  },
  groupDate: {
    fontSize: 12,
    marginTop: 4,
  },
  membersList: {
    marginTop: 12,
    paddingTop: 12,
    borderTopWidth: 1,
    borderTopColor: '#E0E0E0',
  },
  membersListTitle: {
    fontSize: 12,
    fontWeight: '600',
    marginBottom: 4,
  },
  membersListText: {
    fontSize: 13,
    lineHeight: 18,
  },
  fullBadge: {
    alignSelf: 'flex-start',
    paddingHorizontal: 12,
    paddingVertical: 4,
    borderRadius: 12,
    marginTop: 8,
  },
  fullBadgeText: {
    color: '#FFFFFF',
    fontSize: 12,
    fontWeight: '600',
  },
  joinButton: {
    width: '100%',
  },
  memberActions: {
    gap: 12,
  },
  alreadyInGroupBadge: {
    paddingVertical: 12,
    paddingHorizontal: 16,
    borderRadius: 12,
    alignItems: 'center',
  },
  alreadyInGroupText: {
    fontSize: 14,
    fontWeight: '600',
  },
  leaveButton: {
    width: '100%',
  },
  autoAssignmentBadge: {
    paddingVertical: 12,
    paddingHorizontal: 16,
    borderRadius: 12,
    alignItems: 'center',
  },
  autoAssignmentText: {
    fontSize: 14,
    fontWeight: '500',
  },
  fullGroupBadge: {
    paddingVertical: 12,
    paddingHorizontal: 16,
    borderRadius: 12,
    alignItems: 'center',
  },
  fullGroupText: {
    fontSize: 14,
    fontWeight: '500',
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

