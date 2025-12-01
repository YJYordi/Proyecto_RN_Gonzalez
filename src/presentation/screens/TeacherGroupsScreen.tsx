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
  const databaseService = container.getDatabaseService();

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
                const memberships = await databaseService.read('group_memberships', { group_id: group._id });
                membersMap[group._id] = memberships.map((m: any) => m.user_id);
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
      const updatedMemberships = await container.groupMembershipRepository.getByGroupId(selectedGroupId);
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
    
    // Obtener todos los estudiantes del curso (no solo los sin asignar)
    const allStudents = students;
    
    if (allStudents.length === 0) {
      Alert.alert('Info', 'No hay estudiantes en el curso para asignar a grupos.');
      return;
    }

    if (groups.length === 0) {
      Alert.alert('Error', 'No hay grupos creados. Crea grupos primero.');
      return;
    }

    Alert.alert(
      'Confirmar reasignación',
      `Se reasignarán ${allStudents.length} estudiantes aleatoriamente a ${groups.length} grupos (máximo ${maxGroupSize} por grupo). Los estudiantes actualmente asignados serán removidos de sus grupos. ¿Deseas continuar?`,
      [
        { text: 'Cancelar', style: 'cancel' },
        {
          text: 'Reasignar',
          onPress: async () => {
            try {
              // Paso 1: Remover todos los estudiantes de los grupos existentes
              console.log('🔄 Iniciando reasignación aleatoria...');
              
              for (const group of groups) {
                const currentMembers = groupMembersByGroup[group._id] || [];
                for (const memberId of currentMembers) {
                  try {
                    // Obtener la membresía para eliminarla
                    const memberships = await container.groupMembershipRepository.getByGroupId(group._id);
                    const membership = memberships.find((m) => m.user_id === memberId);
                    if (membership) {
                      await container.groupMembershipRepository.delete(membership._id);
                    }
                  } catch (error) {
                    console.error(`Error removiendo estudiante ${memberId} del grupo ${group._id}:`, error);
                  }
                }
              }
              
              console.log('✅ Estudiantes removidos de grupos existentes');
              
              // Paso 2: Mezclar aleatoriamente los estudiantes
              const shuffledStudents = [...allStudents].sort(() => Math.random() - 0.5);
              
              // Paso 3: Asignar estudiantes a grupos de forma round-robin, respetando el máximo por grupo
              let currentGroupIndex = 0;
              let assignedCount = 0;
              const groupCounts = new Array(groups.length).fill(0);
              
              for (const student of shuffledStudents) {
                // Buscar el siguiente grupo que no esté lleno
                let attempts = 0;
                while (groupCounts[currentGroupIndex] >= maxGroupSize && attempts < groups.length) {
                  currentGroupIndex = (currentGroupIndex + 1) % groups.length;
                  attempts++;
                }
                
                // Si todos los grupos están llenos, no podemos asignar más estudiantes
                if (groupCounts[currentGroupIndex] >= maxGroupSize) {
                  console.warn(`⚠️ Todos los grupos están llenos. No se pueden asignar más estudiantes.`);
                  break;
                }
                
                // Asignar estudiante al grupo actual
                try {
                  await container.addStudentToGroupUseCase.execute(
                    groups[currentGroupIndex]._id,
                    student.auth_id
                  );
                  groupCounts[currentGroupIndex]++;
                  assignedCount++;
                  
                  if (__DEV__) {
                    console.log(`✅ Estudiante ${student.name} asignado a ${groups[currentGroupIndex].name} (${groupCounts[currentGroupIndex]}/${maxGroupSize})`);
                  }
                } catch (assignError: any) {
                  console.error(`❌ Error asignando estudiante ${student.name} a grupo ${groups[currentGroupIndex].name}:`, assignError);
                  // Continuar con el siguiente estudiante
                }
                
                // Mover al siguiente grupo
                currentGroupIndex = (currentGroupIndex + 1) % groups.length;
              }
              
              console.log(`📊 Reasignación completada: ${assignedCount}/${allStudents.length} estudiantes asignados a grupos`);
              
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
                  const memberships = await container.groupMembershipRepository.getByGroupId(group._id);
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
              
              if (assignedCount < allStudents.length) {
                const remaining = allStudents.length - assignedCount;
                Alert.alert(
                  'Reasignación completada',
                  `Se asignaron ${assignedCount} de ${allStudents.length} estudiantes. ${remaining} estudiantes no pudieron ser asignados (todos los grupos están llenos).`
                );
              } else {
                Alert.alert('Éxito', `Se reasignaron ${assignedCount} estudiantes aleatoriamente a los grupos.`);
              }
            } catch (error: any) {
              console.error('Error en reasignación aleatoria:', error);
              const errorMessage = error?.message || 'No se pudo completar la reasignación';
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
          {/* Back Button */}
          <TouchableOpacity
            style={styles.backButton}
            onPress={() => navigation.navigate('CourseManagement', { courseId })}
            activeOpacity={0.7}
          >
            <Text style={[styles.backText, { color: colors.primary }]}>
              ← Volver a gestión
            </Text>
          </TouchableOpacity>

          {/* Header */}
          <View style={styles.header}>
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
                                      const updatedMemberships = await container.groupMembershipRepository.getByGroupId(group._id);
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
    marginBottom: 20,
  },
  backText: {
    fontSize: 16,
    fontWeight: '500',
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

