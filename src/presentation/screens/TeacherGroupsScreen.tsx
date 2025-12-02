import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  Modal,
  TextInput,
  Alert,
  ActivityIndicator,
} from 'react-native';
import { useRoute, useNavigation } from '@react-navigation/native';
import { NativeStackNavigationProp } from '@react-navigation/native-stack';
import { Navbar } from '../components/Navbar';
import { HamburgerMenu } from '../components/HamburgerMenu';
import { Button } from '../components/Button';
import { useTheme } from '../hooks/ThemeContext';
import { useCourse } from '../hooks/useCourse';
import { useCategoriesByCourse } from '../hooks/useCategories';
import { DIContainer } from '../../di/container';
import { RootStackParamList } from '../navigation/types';

type NavigationProp = NativeStackNavigationProp<RootStackParamList>;
type RouteProp = {
  key: string;
  name: 'TeacherGroups';
  params: { courseId: string };
};

export const TeacherGroupsScreen: React.FC = () => {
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
  
  const [groupsByCategory, setGroupsByCategory] = useState<{ [key: string]: any[] }>({});
  const [groupMembersByGroup, setGroupMembersByGroup] = useState<{ [key: string]: string[] }>({});
  const [students, setStudents] = useState<any[]>([]);
  const [loadingGroups, setLoadingGroups] = useState<{ [key: string]: boolean }>({});
  const [addGroupModalVisible, setAddGroupModalVisible] = useState(false);
  const [selectedCategoryId, setSelectedCategoryId] = useState<string>('');
  const [newGroupName, setNewGroupName] = useState('');
  const [addStudentModalVisible, setAddStudentModalVisible] = useState(false);
  const [selectedGroupId, setSelectedGroupId] = useState<string>('');
  const [menuVisible, setMenuVisible] = useState(false);

  // Cargar estudiantes del curso
  useEffect(() => {
    const loadStudents = async () => {
      try {
        const memberships = await container.getStudentsByCourseIdUseCase.execute(courseId);
        
        const studentPromises = memberships.map(async (membership) => {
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

  // Cargar grupos por categoría y sus miembros
  useEffect(() => {
    if (categories.length > 0) {
      const loadAllGroups = async () => {
        const groupsMap: { [key: string]: any[] } = {};
        const membersMap: { [key: string]: string[] } = {};
        const loadingMap: { [key: string]: boolean } = {};
        
        for (const category of categories) {
          loadingMap[category._id] = true;
          try {
            const groups = await container.getGroupsByCategoryIdUseCase.execute(category._id);
            groupsMap[category._id] = groups;
            
            // Cargar miembros de cada grupo
            for (const group of groups) {
              try {
                const memberships = await container.getGroupMembershipsByGroupIdUseCase.execute(group._id);
                membersMap[group._id] = memberships.map((m) => m.user_id);
              } catch (error) {
                console.error(`Error loading members for group ${group._id}:`, error);
                membersMap[group._id] = [];
              }
            }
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
      
      loadAllGroups();
    }
  }, [categories]);

  const getUnassignedStudents = (categoryId: string) => {
    const groups = groupsByCategory[categoryId] || [];
    const assignedIds = new Set<string>();
    
    groups.forEach((group: any) => {
      const members = groupMembersByGroup[group._id] || [];
      members.forEach((memberId: string) => {
        assignedIds.add(memberId);
      });
    });
    
    return students.filter((student) => !assignedIds.has(student.auth_id));
  };

  const handleAddGroup = async () => {
    if (!newGroupName.trim()) {
      Alert.alert('Error', 'Por favor ingresa un nombre para el grupo');
      return;
    }
    if (!selectedCategoryId) {
      Alert.alert('Error', 'No se seleccionó una categoría');
      return;
    }
    
    try {
      const group = await container.createGroupUseCase.execute({
        name: newGroupName.trim(),
        category_id: selectedCategoryId,
      });
      
      Alert.alert('Éxito', `Grupo "${newGroupName}" creado exitosamente`);
      setAddGroupModalVisible(false);
      setNewGroupName('');
      setSelectedCategoryId('');
      
      // Recargar grupos
      const groups = await container.getGroupsByCategoryIdUseCase.execute(selectedCategoryId);
      setGroupsByCategory((prev) => ({
        ...prev,
        [selectedCategoryId]: groups,
      }));
    } catch (error: any) {
      Alert.alert('Error', error.message || 'No se pudo crear el grupo');
    }
  };

  const handleAddStudentToGroup = async (studentId: string) => {
    if (!selectedGroupId) {
      Alert.alert('Error', 'No se seleccionó un grupo');
      return;
    }

    try {
      await container.addStudentToGroupUseCase.execute(selectedGroupId, studentId);
      
      // Recargar miembros del grupo
      const updatedMemberships = await container.getGroupMembershipsByGroupIdUseCase.execute(selectedGroupId);
      setGroupMembersByGroup((prev) => ({
        ...prev,
        [selectedGroupId]: updatedMemberships.map((m) => m.user_id),
      }));
      
      setAddStudentModalVisible(false);
      setSelectedGroupId('');
      Alert.alert('Éxito', 'Estudiante agregado al grupo exitosamente');
    } catch (error: any) {
      const errorMessage = error?.message || 'No se pudo agregar el estudiante al grupo';
      Alert.alert('Error', errorMessage);
    }
  };

  const handleGenerateRandomGroups = async (categoryId: string) => {
    const category = categories.find((c) => c._id === categoryId);
    if (!category || !category.grouping_method) return;

    const groups = groupsByCategory[categoryId] || [];
    const maxGroupSize = category.max_group_size || 3;
    
    // Obtener solo los estudiantes sin asignar
    const unassignedStudents = getUnassignedStudents(categoryId);
    
    if (unassignedStudents.length === 0) {
      Alert.alert('Info', 'No hay estudiantes sin asignar para asignar a grupos.');
      return;
    }

    if (groups.length === 0) {
      Alert.alert('Error', 'No hay grupos creados. Crea grupos primero.');
      return;
    }

    Alert.alert(
      'Confirmar asignación',
      `Se asignarán ${unassignedStudents.length} estudiante${unassignedStudents.length !== 1 ? 's' : ''} sin asignar aleatoriamente a ${groups.length} grupo${groups.length !== 1 ? 's' : ''} (máximo ${maxGroupSize} por grupo). Los estudiantes ya asignados no serán movidos. ¿Deseas continuar?`,
      [
        { text: 'Cancelar', style: 'cancel' },
        {
          text: 'Asignar',
          onPress: async () => {
            try {
              console.log('🔄 Iniciando asignación aleatoria de estudiantes sin asignar...');
              
              // Obtener el número actual de miembros en cada grupo
              const groupCounts: { [key: string]: number } = {};
              for (const group of groups) {
                const currentMembers = groupMembersByGroup[group._id] || [];
                groupCounts[group._id] = currentMembers.length;
              }
              
              // Paso 1: Mezclar aleatoriamente los estudiantes sin asignar
              const shuffledStudents = [...unassignedStudents].sort(() => Math.random() - 0.5);
              
              // Paso 2: Asignar estudiantes a grupos de forma round-robin, respetando el máximo por grupo
              let currentGroupIndex = 0;
              let assignedCount = 0;
              let currentGroups = [...groups]; // Copia de los grupos para poder agregar nuevos
              
              for (let studentIndex = 0; studentIndex < shuffledStudents.length; studentIndex++) {
                const student = shuffledStudents[studentIndex];
                
                // Buscar el siguiente grupo que no esté lleno
                let attempts = 0;
                let foundGroup = false;
                
                while (attempts < currentGroups.length) {
                  const currentGroup = currentGroups[currentGroupIndex];
                  const currentCount = groupCounts[currentGroup._id] || 0;
                  
                  if (currentCount < maxGroupSize) {
                    // Este grupo tiene espacio, asignar aquí
                    try {
                      await container.addStudentToGroupUseCase.execute(
                        currentGroup._id,
                        student.auth_id
                      );
                      groupCounts[currentGroup._id] = (groupCounts[currentGroup._id] || 0) + 1;
                      assignedCount++;
                      foundGroup = true;
                      
                      if (__DEV__) {
                        console.log(`✅ Estudiante ${student.name} asignado a ${currentGroup.name} (${groupCounts[currentGroup._id]}/${maxGroupSize})`);
                      }
                    } catch (assignError: any) {
                      console.error(`❌ Error asignando estudiante ${student.name} a grupo ${currentGroup.name}:`, assignError);
                    }
                    break;
                  }
                  
                  // Mover al siguiente grupo
                  currentGroupIndex = (currentGroupIndex + 1) % currentGroups.length;
                  attempts++;
                }
                
                // Si no se encontró un grupo con espacio, crear nuevos grupos
                if (!foundGroup) {
                  const remainingStudents = shuffledStudents.length - studentIndex;
                  if (remainingStudents > 0) {
                    // Calcular cuántos grupos adicionales se necesitan
                    const groupsNeeded = Math.ceil(remainingStudents / maxGroupSize);
                    console.log(`⚠️ Todos los grupos están llenos. Creando ${groupsNeeded} grupo${groupsNeeded !== 1 ? 's' : ''} adicional${groupsNeeded !== 1 ? 'es' : ''} para asignar ${remainingStudents} estudiante${remainingStudents !== 1 ? 's' : ''} restante${remainingStudents !== 1 ? 's' : ''}...`);
                    
                    // Crear los grupos necesarios
                    const newGroups: any[] = [];
                    const existingGroupCount = currentGroups.length;
                    
                    for (let i = 1; i <= groupsNeeded; i++) {
                      const groupName = `Grupo ${String.fromCharCode(64 + existingGroupCount + i)}`; // A, B, C, etc.
                      try {
                        const newGroup = await container.createGroupUseCase.execute({
                          name: groupName,
                          category_id: categoryId,
                        });
                        newGroups.push(newGroup);
                        groupCounts[newGroup._id] = 0; // Inicializar contador del nuevo grupo
                        
                        if (__DEV__) {
                          console.log(`✅ Grupo creado: ${newGroup.name} (ID: ${newGroup._id})`);
                        }
                      } catch (createError: any) {
                        console.error(`❌ Error creando grupo ${groupName}:`, createError);
                      }
                    }
                    
                    // Agregar los nuevos grupos a la lista
                    currentGroups = [...currentGroups, ...newGroups];
                    
                    // Si se crearon grupos, continuar asignando desde el primer nuevo grupo
                    if (newGroups.length > 0) {
                      currentGroupIndex = existingGroupCount; // Empezar desde el primer nuevo grupo
                      // Reintentar asignar este estudiante
                      studentIndex--; // Decrementar para volver a procesar este estudiante
                      continue;
                    } else {
                      // No se pudieron crear grupos, salir
                      console.warn(`⚠️ No se pudieron crear grupos adicionales. ${remainingStudents} estudiantes no pudieron ser asignados.`);
                      break;
                    }
                  } else {
                    break;
                  }
                }
                
                // Mover al siguiente grupo para la siguiente asignación
                currentGroupIndex = (currentGroupIndex + 1) % currentGroups.length;
              }
              
              console.log(`📊 Asignación completada: ${assignedCount}/${unassignedStudents.length} estudiantes sin asignar fueron asignados a grupos`);
              
              // Recargar grupos y miembros
              const updatedGroups = await container.getGroupsByCategoryIdUseCase.execute(categoryId);
              setGroupsByCategory((prev) => ({
                ...prev,
                [categoryId]: updatedGroups,
              }));
              
              // Recargar miembros de cada grupo
              const membersMap: { [key: string]: string[] } = {};
              for (const group of updatedGroups) {
                try {
                  const memberships = await container.getGroupMembershipsByGroupIdUseCase.execute(group._id);
                  membersMap[group._id] = memberships.map((m) => m.user_id);
                } catch (error) {
                  console.error(`Error loading members for group ${group._id}:`, error);
                  membersMap[group._id] = [];
                }
              }
              
              setGroupMembersByGroup((prev) => ({
                ...prev,
                ...membersMap,
              }));
              
              // Determinar si se crearon grupos adicionales
              const groupsCreated = updatedGroups.length - groups.length;
              
              if (assignedCount < unassignedStudents.length) {
                const remaining = unassignedStudents.length - assignedCount;
                let message = `Se asignaron ${assignedCount} de ${unassignedStudents.length} estudiantes sin asignar.`;
                if (groupsCreated > 0) {
                  message += ` Se crearon ${groupsCreated} grupo${groupsCreated !== 1 ? 's' : ''} adicional${groupsCreated !== 1 ? 'es' : ''} para asignar a los estudiantes.`;
                }
                message += ` ${remaining} estudiante${remaining !== 1 ? 's' : ''} no pudieron ser asignados.`;
                Alert.alert('Asignación completada', message);
              } else {
                let message = `Se asignaron ${assignedCount} estudiante${assignedCount !== 1 ? 's' : ''} sin asignar aleatoriamente a los grupos.`;
                if (groupsCreated > 0) {
                  message += ` Se crearon ${groupsCreated} grupo${groupsCreated !== 1 ? 's' : ''} adicional${groupsCreated !== 1 ? 'es' : ''} para completar la asignación.`;
                }
                Alert.alert('Éxito', message);
              }
            } catch (error: any) {
              console.error('Error en asignación aleatoria:', error);
              const errorMessage = error?.message || 'No se pudo completar la asignación';
              Alert.alert('Error', errorMessage);
            }
          },
        },
      ]
    );
  };

  const handleDeleteGroup = async (categoryId: string, groupId: string) => {
    Alert.alert(
      'Confirmar',
      '¿Estás seguro de que deseas eliminar este grupo? Los estudiantes serán movidos a "Sin asignar".',
      [
        { text: 'Cancelar', style: 'cancel' },
        {
          text: 'Eliminar',
          style: 'destructive',
          onPress: async () => {
            try {
              await container.deleteGroupUseCase.execute(groupId);
              Alert.alert('Éxito', 'Grupo eliminado');
              
              // Recargar grupos
              const groups = await container.getGroupsByCategoryIdUseCase.execute(categoryId);
              setGroupsByCategory((prev) => ({
                ...prev,
                [categoryId]: groups,
              }));
            } catch (error: any) {
              Alert.alert('Error', error.message || 'No se pudo eliminar el grupo');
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
            <Text style={[styles.title, { color: colors.text }]}>Gestión de Grupos</Text>
            <Text style={[styles.subtitle, { color: colors.textSecondary }]}>
              {course.name}
            </Text>
          </View>

          {/* Categories and Groups */}
          {categories.length > 0 ? (
            categories.map((category) => {
              const groups = groupsByCategory[category._id] || [];
              const totalStudents = students.length;
              const unassignedStudents = getUnassignedStudents(category._id);

              return (
                <View
                  key={category._id}
                  style={[
                    styles.categorySection,
                    { backgroundColor: colors.surface, borderColor: colors.border },
                  ]}
                >
                  <View style={styles.categoryHeader}>
                    <View style={styles.categoryTitleSection}>
                      <Text style={[styles.categoryTitle, { color: colors.text }]}>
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
                    <View style={styles.categoryStats}>
                      <Text style={[styles.statText, { color: colors.textSecondary }]}>
                        Total: {totalStudents}
                      </Text>
                      <Text style={[styles.statText, { color: colors.textSecondary }]}>
                        Grupos: {groups.length}
                        {category.grouping_method && (category as any).num_groups && (
                          <Text style={{ color: colors.textSecondary }}>
                            {' '}/{(category as any).num_groups}
                          </Text>
                        )}
                      </Text>
                      <Text style={[styles.statText, { color: colors.textSecondary }]}>
                        Sin asignar: {unassignedStudents.length}
                      </Text>
                      {category.grouping_method && (category as any).num_groups && (
                        <Text style={[styles.statText, { color: colors.textSecondary }]}>
                          Config: {(category as any).num_groups} grupos × {category.max_group_size} integrantes
                        </Text>
                      )}
                    </View>
                    <View style={styles.categoryActions}>
                      {category.grouping_method && (
                        <>
                          {groups.length === 0 && unassignedStudents.length > 0 && (
                            <Button
                              title={`Generar ${(category as any).num_groups || 3} Grupos Aleatorios`}
                              onPress={() => handleGenerateRandomGroups(category._id)}
                              variant="success"
                              style={styles.generateButton}
                            />
                          )}
                          {groups.length > 0 && unassignedStudents.length > 0 && (
                            <Button
                              title="Asignar aleatoriamente"
                              onPress={() => handleGenerateRandomGroups(category._id)}
                              variant="success"
                              style={styles.generateButton}
                            />
                          )}
                        </>
                      )}
                      {!category.grouping_method && (
                        <Button
                          title="Agregar Grupo"
                          onPress={() => {
                            setSelectedCategoryId(category._id);
                            setAddGroupModalVisible(true);
                          }}
                          variant="primary"
                          style={styles.addButton}
                        />
                      )}
                    </View>
                  </View>

                  {/* Groups */}
                  <View style={styles.groupsContainer}>
                    {loadingGroups[category._id] ? (
                      <View style={styles.loadingCategoryContainer}>
                        <ActivityIndicator size="small" color={colors.primary} />
                        <Text style={[styles.loadingCategoryText, { color: colors.textSecondary }]}>
                          Cargando grupos...
                        </Text>
                      </View>
                    ) : groups.length > 0 ? (
                      groups.map((group: any) => {
                        const memberIds = groupMembersByGroup[group._id] || [];
                        const groupMembers = memberIds.map((memberId: string) => {
                          const student = students.find((s) => s.auth_id === memberId);
                          return student || { auth_id: memberId, name: 'Estudiante desconocido', email: '' };
                        });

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
                                  styles.groupSize,
                                  { backgroundColor: colors.primary },
                                ]}
                              >
                                <Text style={styles.groupSizeText}>
                                  {groupMembers.length}/{category.max_group_size}
                                </Text>
                              </View>
                            <TouchableOpacity
                              onPress={() => handleDeleteGroup(category._id, group._id)}
                              activeOpacity={0.7}
                            >
                              <Text style={styles.deleteIcon}>🗑️</Text>
                            </TouchableOpacity>
                          </View>
                          <View style={styles.membersList}>
                            {groupMembers.map((member: any) => (
                              <View key={member.auth_id || member._id} style={styles.memberItem}>
                                <View style={styles.memberInfo}>
                                  <Text style={[styles.memberName, { color: colors.text }]}>
                                    {member.name || 'Estudiante desconocido'}
                                  </Text>
                                  <Text
                                    style={[styles.memberEmail, { color: colors.textSecondary }]}
                                  >
                                    {member.email || ''}
                                  </Text>
                                </View>
                                <TouchableOpacity 
                                  activeOpacity={0.7}
                                  onPress={async () => {
                                    // Remover estudiante del grupo usando el caso de uso
                                    try {
                                      await container.removeStudentFromGroupUseCase.execute(group._id, member.auth_id);
                                      
                                      // Recargar miembros
                                      const updatedMemberships = await container.getGroupMembershipsByGroupIdUseCase.execute(group._id);
                                      setGroupMembersByGroup((prev) => ({
                                        ...prev,
                                        [group._id]: updatedMemberships.map((m) => m.user_id),
                                      }));
                                      
                                      Alert.alert('Éxito', 'Estudiante removido del grupo');
                                    } catch (error: any) {
                                      const errorMessage = error?.message || 'No se pudo remover el estudiante';
                                      Alert.alert('Error', errorMessage);
                                    }
                                  }}
                                >
                                  <Text style={styles.removeIcon}>✕</Text>
                                </TouchableOpacity>
                              </View>
                            ))}
                          </View>
                          {unassignedStudents.length > 0 && (
                            <View style={styles.addMemberSection}>
                              <TouchableOpacity
                                onPress={() => {
                                  setSelectedGroupId(group._id);
                                  setAddStudentModalVisible(true);
                                }}
                                activeOpacity={0.7}
                              >
                                <Text style={[styles.addMemberText, { color: colors.primary }]}>
                                  + Agregar estudiante...
                                </Text>
                              </TouchableOpacity>
                            </View>
                          )}
                        </View>
                      );
                    })
                    ) : (
                      <Text style={[styles.noGroupsText, { color: colors.textSecondary }]}>
                        No hay grupos en esta categoría. Crea uno para comenzar.
                      </Text>
                    )}
                  </View>
                </View>
              );
            })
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

      {/* Add Group Modal */}
      <Modal
        visible={addGroupModalVisible}
        transparent
        animationType="slide"
        onRequestClose={() => setAddGroupModalVisible(false)}
      >
        <View style={styles.modalOverlay}>
          <View
            style={[
              styles.modalContent,
              { backgroundColor: colors.surface, borderColor: colors.border },
            ]}
          >
            <View style={styles.modalHeader}>
              <Text style={[styles.modalTitle, { color: colors.text }]}>
                Agregar Nuevo Grupo
              </Text>
              <TouchableOpacity onPress={() => setAddGroupModalVisible(false)}>
                <Text style={styles.closeIcon}>✕</Text>
              </TouchableOpacity>
            </View>
            <View style={styles.modalBody}>
              <Text style={[styles.modalLabel, { color: colors.text }]}>
                Nombre del grupo *
              </Text>
              <TextInput
                style={[
                  styles.modalInput,
                  {
                    backgroundColor: colors.inputBackground,
                    borderColor: colors.inputBorder,
                    color: colors.text,
                  },
                ]}
                placeholder="Ej: Grupo D"
                placeholderTextColor={colors.textSecondary}
                value={newGroupName}
                onChangeText={setNewGroupName}
              />
            </View>
            <View style={styles.modalActions}>
              <Button
                title="Cancelar"
                onPress={() => setAddGroupModalVisible(false)}
                variant="secondary"
                style={styles.modalCancelButton}
              />
              <Button
                title="Crear Grupo"
                onPress={handleAddGroup}
                variant="primary"
                style={styles.modalSubmitButton}
              />
            </View>
          </View>
        </View>
      </Modal>

      {/* Add Student Modal */}
      <Modal
        visible={addStudentModalVisible}
        transparent
        animationType="slide"
        onRequestClose={() => {
          setAddStudentModalVisible(false);
          setSelectedGroupId('');
        }}
      >
        <View style={styles.modalOverlay}>
          <View
            style={[
              styles.modalContent,
              { backgroundColor: colors.surface, borderColor: colors.border },
            ]}
          >
            <View style={styles.modalHeader}>
              <Text style={[styles.modalTitle, { color: colors.text }]}>
                Agregar Estudiante al Grupo
              </Text>
              <TouchableOpacity
                onPress={() => {
                  setAddStudentModalVisible(false);
                  setSelectedGroupId('');
                }}
              >
                <Text style={styles.closeIcon}>✕</Text>
              </TouchableOpacity>
            </View>
            <View style={styles.modalBody}>
              {(() => {
                // Encontrar la categoría del grupo seleccionado
                const category = categories.find((cat) => {
                  const groups = groupsByCategory[cat._id] || [];
                  return groups.some((g: any) => g._id === selectedGroupId);
                });
                
                if (!category) {
                  return (
                    <Text style={[styles.modalLabel, { color: colors.textSecondary }]}>
                      No se pudo encontrar la categoría del grupo.
                    </Text>
                  );
                }
                
                const unassignedStudents = getUnassignedStudents(category._id);
                
                if (unassignedStudents.length === 0) {
                  return (
                    <Text style={[styles.modalLabel, { color: colors.textSecondary }]}>
                      No hay estudiantes disponibles para agregar.
                    </Text>
                  );
                }
                
                return (
                  <ScrollView style={styles.studentList}>
                    {unassignedStudents.map((student) => (
                      <TouchableOpacity
                        key={student.auth_id}
                        style={[
                          styles.studentItem,
                          { backgroundColor: colors.card, borderColor: colors.border },
                        ]}
                        onPress={() => handleAddStudentToGroup(student.auth_id)}
                        activeOpacity={0.7}
                      >
                        <View style={styles.studentInfo}>
                          <Text style={[styles.studentName, { color: colors.text }]}>
                            {student.name}
                          </Text>
                          <Text style={[styles.studentEmail, { color: colors.textSecondary }]}>
                            {student.email}
                          </Text>
                        </View>
                        <Text style={[styles.addIcon, { color: colors.primary }]}>+</Text>
                      </TouchableOpacity>
                    ))}
                  </ScrollView>
                );
              })()}
            </View>
            <View style={styles.modalActions}>
              <Button
                title="Cancelar"
                onPress={() => {
                  setAddStudentModalVisible(false);
                  setSelectedGroupId('');
                }}
                variant="secondary"
                style={styles.modalCancelButton}
              />
            </View>
          </View>
        </View>
      </Modal>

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
          // Ya estamos en grupos
        }}
        onStudentsPress={() => {
          setMenuVisible(false);
          navigation.navigate('TeacherStudents', { courseId });
        }}
        onCategoriesPress={() => {
          setMenuVisible(false);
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
  title: {
    fontSize: 28,
    fontWeight: '700',
    marginBottom: 8,
  },
  subtitle: {
    fontSize: 16,
  },
  categorySection: {
    borderRadius: 16,
    padding: 24,
    marginBottom: 20,
    borderWidth: 1,
  },
  categoryHeader: {
    marginBottom: 20,
  },
  categoryTitleSection: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    marginBottom: 12,
    flexWrap: 'wrap',
  },
  categoryTitle: {
    fontSize: 20,
    fontWeight: '700',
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
  categoryStats: {
    flexDirection: 'row',
    gap: 16,
    marginBottom: 12,
  },
  statText: {
    fontSize: 14,
  },
  categoryActions: {
    flexDirection: 'row',
    gap: 12,
    flexWrap: 'wrap',
  },
  generateButton: {
    paddingHorizontal: 16,
    paddingVertical: 10,
  },
  addButton: {
    paddingHorizontal: 16,
    paddingVertical: 10,
  },
  groupsContainer: {
    gap: 16,
  },
  groupCard: {
    borderRadius: 12,
    padding: 16,
    borderWidth: 1,
  },
  groupHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    marginBottom: 12,
  },
  groupName: {
    fontSize: 18,
    fontWeight: '600',
    flex: 1,
  },
  groupSize: {
    paddingHorizontal: 12,
    paddingVertical: 4,
    borderRadius: 12,
  },
  groupSizeText: {
    color: '#FFFFFF',
    fontSize: 12,
    fontWeight: '600',
  },
  deleteIcon: {
    fontSize: 18,
  },
  membersList: {
    gap: 8,
  },
  memberItem: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingVertical: 8,
  },
  memberInfo: {
    flex: 1,
  },
  memberName: {
    fontSize: 14,
    fontWeight: '500',
    marginBottom: 2,
  },
  memberEmail: {
    fontSize: 12,
  },
  removeIcon: {
    fontSize: 18,
    color: '#EF5350',
  },
  addMemberSection: {
    marginTop: 8,
    paddingTop: 8,
    borderTopWidth: 1,
    borderTopColor: '#E0E0E0',
  },
  addMemberText: {
    fontSize: 14,
    fontWeight: '500',
  },
  noGroupsText: {
    fontSize: 14,
    textAlign: 'center',
    padding: 20,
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
  modalOverlay: {
    flex: 1,
    backgroundColor: 'rgba(0, 0, 0, 0.5)',
    justifyContent: 'center',
    alignItems: 'center',
    padding: 20,
  },
  modalContent: {
    width: '100%',
    maxWidth: 400,
    borderRadius: 16,
    borderWidth: 1,
    padding: 24,
  },
  modalHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 24,
  },
  modalTitle: {
    fontSize: 20,
    fontWeight: '700',
  },
  closeIcon: {
    fontSize: 24,
    color: '#999',
  },
  modalBody: {
    marginBottom: 24,
  },
  modalLabel: {
    fontSize: 14,
    fontWeight: '600',
    marginBottom: 8,
  },
  modalInput: {
    borderWidth: 2,
    borderRadius: 12,
    paddingHorizontal: 16,
    paddingVertical: 14,
    fontSize: 16,
  },
  modalActions: {
    flexDirection: 'row',
    gap: 12,
  },
  modalCancelButton: {
    flex: 1,
  },
  modalSubmitButton: {
    flex: 1,
  },
  studentList: {
    maxHeight: 400,
  },
  studentItem: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    padding: 16,
    borderRadius: 12,
    borderWidth: 1,
    marginBottom: 12,
  },
  studentInfo: {
    flex: 1,
  },
  studentName: {
    fontSize: 16,
    fontWeight: '600',
    marginBottom: 4,
  },
  studentEmail: {
    fontSize: 14,
  },
  addIcon: {
    fontSize: 24,
    fontWeight: '700',
    marginLeft: 12,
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

