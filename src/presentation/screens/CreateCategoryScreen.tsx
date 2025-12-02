import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  TextInput,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  KeyboardAvoidingView,
  Platform,
  Alert,
  ActivityIndicator,
} from 'react-native';
import { useRoute, useNavigation } from '@react-navigation/native';
import { NativeStackNavigationProp } from '@react-navigation/native-stack';
import { Navbar } from '../components/Navbar';
import { Button } from '../components/Button';
import { HamburgerMenu } from '../components/HamburgerMenu';
import { useTheme } from '../hooks/ThemeContext';
import { useAuth } from '../auth/AuthContext';
import { DIContainer } from '../../di/container';
import { RootStackParamList } from '../navigation/types';

type NavigationProp = NativeStackNavigationProp<RootStackParamList>;
type RouteProp = {
  key: string;
  name: 'CreateCategory';
  params: { courseId: string };
};

export const CreateCategoryScreen: React.FC = () => {
  const route = useRoute<RouteProp>();
  const navigation = useNavigation<NavigationProp>();
  const { courseId } = route.params;
  const { colors } = useTheme();
  const { userId } = useAuth();
  const container = DIContainer.getInstance();
  
  const [isTeacher, setIsTeacher] = useState<boolean>(false);
  const [checkingRole, setCheckingRole] = useState<boolean>(true);
  
  const [categoryName, setCategoryName] = useState('');
  const [groupingMethod, setGroupingMethod] = useState<'random' | 'self'>('random');
  const [maxGroupSize, setMaxGroupSize] = useState('3');
  const [numGroups, setNumGroups] = useState('3');
  const [loading, setLoading] = useState(false);
  const [menuVisible, setMenuVisible] = useState(false);
  const [numStudents, setNumStudents] = useState<number | null>(null);

  // Verificar si el usuario es profesor y cargar número de estudiantes
  useEffect(() => {
    const checkUserRole = async () => {
      if (!userId || !courseId) {
        setCheckingRole(false);
        return;
      }
      
      try {
        setCheckingRole(true);
        const memberships = await container.getCourseMembershipsByCourseIdUseCase.execute(courseId);
        const userMembership = memberships.find((m) => m.user_id === userId);
        
        if (userMembership) {
          const role = userMembership.role;
          const teacherRole = role === 'profesor' || role === 'teacher';
          setIsTeacher(teacherRole);
          
          if (!teacherRole) {
            Alert.alert('Acceso denegado', 'Solo los profesores pueden crear categorías.');
            if (navigation.canGoBack()) {
              navigation.goBack();
            } else {
              navigation.navigate('Home');
            }
          }
        } else {
          // Si no hay membresía, verificar si es el creador del curso
          const course = await container.getCourseByIdUseCase.execute(courseId);
          const isCreator = course?.creator_id === userId;
          setIsTeacher(isCreator);
          
          if (!isCreator) {
            Alert.alert('Acceso denegado', 'Solo los profesores pueden crear categorías.');
            if (navigation.canGoBack()) {
              navigation.goBack();
            } else {
              navigation.navigate('Home');
            }
          }
        }
        
        // Cargar número de estudiantes del curso
        try {
          const students = await container.getStudentsByCourseIdUseCase.execute(courseId);
          setNumStudents(students.length);
        } catch (error) {
          console.error('Error loading students count:', error);
        }
      } catch (error) {
        console.error('Error checking user role:', error);
        Alert.alert('Error', 'No se pudo verificar el rol del usuario.');
        if (navigation.canGoBack()) {
          navigation.goBack();
        } else {
          navigation.navigate('Home');
        }
      } finally {
        setCheckingRole(false);
      }
    };

    if (courseId && userId) {
      checkUserRole();
    }
  }, [userId, courseId, container, navigation]);

  const handleCreateCategory = async () => {
    if (!categoryName.trim()) {
      Alert.alert('Error', 'Por favor ingresa un nombre para la categoría');
      return;
    }

    const maxSize = parseInt(maxGroupSize);
    if (isNaN(maxSize) || maxSize < 2 || maxSize > 10) {
      Alert.alert('Error', 'El tamaño máximo debe estar entre 2 y 10');
      return;
    }

    const numGroupsValue = parseInt(numGroups);
    if (isNaN(numGroupsValue) || numGroupsValue < 1 || numGroupsValue > 20) {
      Alert.alert('Error', 'El número de grupos debe estar entre 1 y 20');
      return;
    }

    // Validar número mínimo de grupos para asignación aleatoria
    if (groupingMethod === 'random') {
      try {
        // Obtener todos los estudiantes del curso
        const courseMemberships = await container.getStudentsByCourseIdUseCase.execute(courseId);
        const students = courseMemberships.filter(
          (m) => m.role === 'estudiante' || m.role === 'student'
        );
        
        const numStudents = students.length;
        
        if (numStudents > 0) {
          // Calcular el número mínimo de grupos necesarios
          const minGroupsRequired = Math.ceil(numStudents / maxSize);
          
          if (numGroupsValue < minGroupsRequired) {
            Alert.alert(
              'Número de grupos insuficiente',
              `El curso tiene ${numStudents} estudiante${numStudents !== 1 ? 's' : ''}.\n\n` +
              `Con un máximo de ${maxSize} estudiante${maxSize !== 1 ? 's' : ''} por grupo, ` +
              `se necesitan al menos ${minGroupsRequired} grupo${minGroupsRequired !== 1 ? 's' : ''} ` +
              `para asignar a todos los estudiantes.\n\n` +
              `Por favor, ingresa un número de grupos mayor o igual a ${minGroupsRequired}.`,
              [{ text: 'Entendido' }]
            );
            return;
          }
        }
      } catch (error) {
        console.error('Error validando número de grupos:', error);
        // Continuar con la creación si hay error al validar
      }
    }

    setLoading(true);
    try {
      const categoryData = {
        name: categoryName.trim(),
        course_id: courseId,
        grouping_method: groupingMethod === 'random',
        max_group_size: maxSize,
      };

      // Crear la categoría
      const createdCategory = await container.createCategoryUseCase.execute(categoryData);
      
      if (__DEV__) {
        console.log(`✅ Categoría creada:`, {
          _id: createdCategory._id,
          name: createdCategory.name,
          course_id: createdCategory.course_id,
        });
      }
      
      // Validar que la categoría se creó correctamente
      if (!createdCategory || !createdCategory._id) {
        throw new Error('La categoría se creó pero no se obtuvo un ID válido');
      }
      
      // Crear los grupos automáticamente después de crear la categoría
      const createdGroups: any[] = [];
      let groupsError: any = null;
      
      console.log(`🔨 Iniciando creación de ${numGroupsValue} grupos para la categoría "${createdCategory.name}" (ID: ${createdCategory._id})`);
      
      for (let i = 1; i <= numGroupsValue; i++) {
        const groupName = `Grupo ${String.fromCharCode(64 + i)}`; // A, B, C, etc.
        const groupData = {
          name: groupName,
          category_id: createdCategory._id,
        };
        
        console.log(`🔨 [${i}/${numGroupsValue}] Creando grupo:`, groupData);
        
        try {
          const createdGroup = await container.createGroupUseCase.execute(groupData);
          createdGroups.push(createdGroup);
          
          console.log(`✅ [${i}/${numGroupsValue}] Grupo creado exitosamente:`, {
            _id: createdGroup._id,
            name: createdGroup.name,
            category_id: createdGroup.category_id,
          });
        } catch (singleGroupError: any) {
          console.error(`❌ [${i}/${numGroupsValue}] Error creando grupo "${groupName}":`, singleGroupError);
          groupsError = singleGroupError;
          // Continuar creando los demás grupos
        }
      }
      
      console.log(`📊 Resumen: ${createdGroups.length}/${numGroupsValue} grupos creados exitosamente`);
      
      if (createdGroups.length === 0) {
        throw new Error('No se pudo crear ningún grupo. Verifica los logs para más detalles.');
      }
      
      if (createdGroups.length < numGroupsValue) {
        const missing = numGroupsValue - createdGroups.length;
        console.warn(`⚠️ Se crearon ${createdGroups.length} de ${numGroupsValue} grupos. Faltan ${missing} grupos.`);
      }
      
      // Si es método aleatorio, asignar estudiantes automáticamente a los grupos
      if (groupingMethod === 'random' && createdGroups.length > 0) {
        try {
          console.log(`🎲 Iniciando asignación aleatoria de estudiantes a grupos...`);
          
          // Obtener todos los estudiantes del curso
          const courseMemberships = await container.getStudentsByCourseIdUseCase.execute(courseId);
          const students = courseMemberships.filter(
            (m) => m.role === 'estudiante' || m.role === 'student'
          );
          
          console.log(`👥 Encontrados ${students.length} estudiantes en el curso`);
          
          if (students.length > 0) {
            // Mezclar aleatoriamente la lista de estudiantes
            const shuffledStudents = [...students].sort(() => Math.random() - 0.5);
            
            // Asignar estudiantes a grupos de forma round-robin, respetando el máximo por grupo
            let currentGroupIndex = 0;
            let assignedCount = 0;
            const groupCounts = new Array(createdGroups.length).fill(0);
            
            for (const student of shuffledStudents) {
              // Buscar el siguiente grupo que no esté lleno
              let attempts = 0;
              while (groupCounts[currentGroupIndex] >= maxSize && attempts < createdGroups.length) {
                currentGroupIndex = (currentGroupIndex + 1) % createdGroups.length;
                attempts++;
              }
              
              // Si todos los grupos están llenos, no podemos asignar más estudiantes
              if (groupCounts[currentGroupIndex] >= maxSize) {
                console.warn(`⚠️ Todos los grupos están llenos. No se pueden asignar más estudiantes.`);
                break;
              }
              
              // Asignar estudiante al grupo actual
              try {
                await container.addStudentToGroupUseCase.execute(
                  createdGroups[currentGroupIndex]._id,
                  student.user_id
                );
                groupCounts[currentGroupIndex]++;
                assignedCount++;
                
                if (__DEV__) {
                  console.log(`✅ Estudiante ${student.user_id} asignado a ${createdGroups[currentGroupIndex].name} (${groupCounts[currentGroupIndex]}/${maxSize})`);
                }
              } catch (assignError: any) {
                console.error(`❌ Error asignando estudiante ${student.user_id} a grupo ${createdGroups[currentGroupIndex].name}:`, assignError);
                // Continuar con el siguiente estudiante
              }
              
              // Mover al siguiente grupo
              currentGroupIndex = (currentGroupIndex + 1) % createdGroups.length;
            }
            
            console.log(`📊 Asignación completada: ${assignedCount}/${students.length} estudiantes asignados a grupos`);
            
            if (assignedCount < students.length) {
              const remaining = students.length - assignedCount;
              console.warn(`⚠️ ${remaining} estudiantes no pudieron ser asignados (todos los grupos están llenos)`);
            }
          } else {
            console.log(`ℹ️ No hay estudiantes en el curso para asignar a grupos`);
          }
        } catch (assignError: any) {
          console.error(`❌ Error en asignación automática de estudiantes:`, assignError);
          // No lanzar error, solo registrar. Los grupos ya están creados.
        }
      }
      
      // Navegar a la pantalla de categorías para ver la nueva categoría
      navigation.navigate('TeacherCategories', { courseId });
      
      // Mostrar mensaje de éxito después de navegar
      setTimeout(() => {
        if (groupsError) {
          Alert.alert(
            'Éxito parcial',
            `Categoría "${categoryData.name}" creada. Se crearon ${createdGroups.length} de ${numGroupsValue} grupos. Puedes crear los grupos faltantes manualmente.`
          );
        } else {
          const successMessage = groupingMethod === 'random'
            ? `Categoría "${categoryData.name}" creada. ${createdGroups.length} grupos creados y estudiantes asignados automáticamente.`
            : `Categoría "${categoryData.name}" y ${createdGroups.length} grupos creados exitosamente`;
          Alert.alert('Éxito', successMessage);
        }
      }, 300);
    } catch (error: any) {
      const errorMessage = error?.message || error?.toString() || 'No se pudo crear la categoría';
      console.error('❌ Error creando categoría o grupos:', error);
      Alert.alert('Error', errorMessage);
    } finally {
      setLoading(false);
    }
  };

  // No mostrar la pantalla si no es profesor o si aún se está verificando
  if (checkingRole || (courseId && !isTeacher)) {
    return (
      <View style={[styles.container, { backgroundColor: colors.background }]}>
        <Navbar />
        <View style={styles.loadingContainer}>
          <ActivityIndicator size="large" color={colors.primary} />
          <Text style={[styles.loadingText, { color: colors.textSecondary }]}>
            {checkingRole ? 'Verificando permisos...' : 'Cargando...'}
          </Text>
        </View>
      </View>
    );
  }

  return (
    <KeyboardAvoidingView
      style={[styles.container, { backgroundColor: colors.background }]}
      behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
    >
      <Navbar />

      <ScrollView
        style={styles.scrollView}
        keyboardShouldPersistTaps="handled"
      >
        <View style={styles.content}>
          {/* Header with Back Button and Hamburger Menu */}
          <View style={styles.headerRow}>
            <TouchableOpacity
              style={styles.backButton}
              onPress={() => navigation.goBack()}
              activeOpacity={0.7}
            >
              <Text style={[styles.backText, { color: colors.primary }]}>← Volver</Text>
            </TouchableOpacity>
            <TouchableOpacity
              style={[styles.hamburgerButton, { backgroundColor: colors.primary }]}
              onPress={() => setMenuVisible(true)}
              activeOpacity={0.7}
            >
              <Text style={styles.hamburgerIcon}>☰</Text>
            </TouchableOpacity>
          </View>

          {/* Form Section */}
          <View
            style={[
              styles.formSection,
              { backgroundColor: colors.surface, borderColor: colors.border },
            ]}
          >
            <View style={styles.formHeader}>
              <Text style={[styles.formTitle, { color: colors.text }]}>
                Crear Nueva Categoría
              </Text>
              <Text style={[styles.formSubtitle, { color: colors.textSecondary }]}>
                Configura una nueva categoría para tu curso
              </Text>
            </View>

            <View style={styles.form}>
              <View style={styles.formGroup}>
                <Text style={[styles.label, { color: colors.text }]}>
                  Nombre de la categoría *
                </Text>
                <TextInput
                  style={[
                    styles.input,
                    {
                      backgroundColor: colors.inputBackground,
                      borderColor: colors.inputBorder,
                      color: colors.text,
                    },
                  ]}
                  placeholder="Ej: Fundamentos, Avanzado, Práctica"
                  placeholderTextColor={colors.textSecondary}
                  value={categoryName}
                  onChangeText={setCategoryName}
                />
              </View>

              <View style={styles.formGroup}>
                <Text style={[styles.label, { color: colors.text }]}>
                  Método de agrupación *
                </Text>
                <View style={styles.methodButtons}>
                  <TouchableOpacity
                    style={[
                      styles.methodButton,
                      groupingMethod === 'random' && { backgroundColor: colors.primary },
                      { borderColor: colors.border },
                    ]}
                    onPress={() => setGroupingMethod('random')}
                    activeOpacity={0.7}
                  >
                    <Text
                      style={[
                        styles.methodButtonText,
                        groupingMethod === 'random' && { color: '#FFFFFF' },
                        groupingMethod !== 'random' && { color: colors.text },
                      ]}
                    >
                      🔀 Aleatorio
                    </Text>
                  </TouchableOpacity>
                  <TouchableOpacity
                    style={[
                      styles.methodButton,
                      groupingMethod === 'self' && { backgroundColor: colors.primary },
                      { borderColor: colors.border },
                    ]}
                    onPress={() => setGroupingMethod('self')}
                    activeOpacity={0.7}
                  >
                    <Text
                      style={[
                        styles.methodButtonText,
                        groupingMethod === 'self' && { color: '#FFFFFF' },
                        groupingMethod !== 'self' && { color: colors.text },
                      ]}
                    >
                      👥 Autoinscripción
                    </Text>
                  </TouchableOpacity>
                </View>
              </View>

              <View style={styles.formGroup}>
                <Text style={[styles.label, { color: colors.text }]}>
                  {groupingMethod === 'random' ? 'Integrantes por grupo *' : 'Tamaño máximo de grupo *'}
                </Text>
                <TextInput
                  style={[
                    styles.input,
                    {
                      backgroundColor: colors.inputBackground,
                      borderColor: colors.inputBorder,
                      color: colors.text,
                    },
                  ]}
                  placeholder="3"
                  placeholderTextColor={colors.textSecondary}
                  value={maxGroupSize}
                  onChangeText={setMaxGroupSize}
                  keyboardType="number-pad"
                />
                <Text style={[styles.hint, { color: colors.textSecondary }]}>
                  {groupingMethod === 'random'
                    ? 'Número de estudiantes por grupo (mínimo 2, máximo 10)'
                    : 'Número máximo de estudiantes por grupo (mínimo 2, máximo 10)'}
                </Text>
              </View>

              <View style={styles.formGroup}>
                <Text style={[styles.label, { color: colors.text }]}>
                  Número de grupos *
                </Text>
                <TextInput
                  style={[
                    styles.input,
                    {
                      backgroundColor: colors.inputBackground,
                      borderColor: (() => {
                        if (groupingMethod === 'random' && numStudents !== null && numStudents > 0) {
                          const maxSizeValue = parseInt(maxGroupSize) || 3;
                          const minGroupsRequired = Math.ceil(numStudents / maxSizeValue);
                          const numGroupsValue = parseInt(numGroups) || 0;
                          if (numGroupsValue > 0 && numGroupsValue < minGroupsRequired) {
                            return colors.error;
                          }
                        }
                        return colors.inputBorder;
                      })(),
                      color: colors.text,
                    },
                  ]}
                  placeholder="3"
                  placeholderTextColor={colors.textSecondary}
                  value={numGroups}
                  onChangeText={setNumGroups}
                  keyboardType="number-pad"
                />
                {(() => {
                  const maxSizeValue = parseInt(maxGroupSize) || 3;
                  const minGroupsRequired = numStudents !== null && numStudents > 0 
                    ? Math.ceil(numStudents / maxSizeValue)
                    : null;
                  const numGroupsValue = parseInt(numGroups) || 0;
                  const isInsufficient = groupingMethod === 'random' && 
                    minGroupsRequired !== null && 
                    numGroupsValue > 0 && 
                    numGroupsValue < minGroupsRequired;
                  
                  return (
                    <>
                      {isInsufficient && (
                        <View style={[styles.warningBox, { backgroundColor: colors.error + '20', borderColor: colors.error }]}>
                          <Text style={[styles.warningText, { color: colors.error }]}>
                            ⚠️ Número de grupos insuficiente. Se necesitan al menos {minGroupsRequired} grupo{minGroupsRequired !== 1 ? 's' : ''} para asignar a todos los estudiantes.
                          </Text>
                        </View>
                      )}
                      <Text style={[styles.hint, { color: colors.textSecondary }]}>
                        {groupingMethod === 'random'
                          ? minGroupsRequired !== null
                            ? `Número de grupos a crear (mínimo ${minGroupsRequired}, máximo 20). ` +
                              `El curso tiene ${numStudents} estudiante${numStudents !== 1 ? 's' : ''} ` +
                              `y máximo ${maxSizeValue} por grupo. Los estudiantes se asignarán aleatoriamente.`
                            : 'Número de grupos a crear (mínimo 1, máximo 20). Los estudiantes se asignarán aleatoriamente.'
                          : 'Número de grupos a crear (mínimo 1, máximo 20). Los estudiantes podrán unirse a estos grupos.'}
                      </Text>
                    </>
                  );
                })()}
              </View>

              <View style={styles.formActions}>
                <Button
                  title="Cancelar"
                  onPress={() => navigation.goBack()}
                  variant="secondary"
                  style={styles.cancelButton}
                  disabled={loading}
                />
                <Button
                  title={loading ? 'Creando...' : 'Crear Categoría'}
                  onPress={handleCreateCategory}
                  variant="primary"
                  style={styles.submitButton}
                  disabled={loading}
                />
              </View>
              {loading && (
                <View style={styles.loadingOverlay}>
                  <ActivityIndicator size="large" color={colors.primary} />
                </View>
              )}
            </View>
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
    </KeyboardAvoidingView>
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
    marginBottom: 20,
  },
  backButton: {
    flex: 1,
  },
  backText: {
    fontSize: 16,
    fontWeight: '500',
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
  formSection: {
    borderRadius: 16,
    padding: 24,
    borderWidth: 1,
  },
  formHeader: {
    marginBottom: 32,
    paddingBottom: 24,
    borderBottomWidth: 2,
    borderBottomColor: '#F0F0F0',
  },
  formTitle: {
    fontSize: 28,
    fontWeight: '700',
    marginBottom: 8,
  },
  formSubtitle: {
    fontSize: 16,
  },
  form: {
    opacity: 1,
  },
  formGroup: {
    marginBottom: 24,
  },
  label: {
    fontSize: 14,
    fontWeight: '600',
    marginBottom: 8,
  },
  input: {
    borderWidth: 2,
    borderRadius: 12,
    paddingHorizontal: 16,
    paddingVertical: 14,
    fontSize: 16,
  },
  hint: {
    fontSize: 12,
    marginTop: 6,
  },
  methodButtons: {
    flexDirection: 'row',
    gap: 12,
  },
  methodButton: {
    flex: 1,
    paddingVertical: 14,
    paddingHorizontal: 16,
    borderRadius: 12,
    borderWidth: 2,
    alignItems: 'center',
  },
  methodButtonText: {
    fontSize: 16,
    fontWeight: '500',
  },
  formActions: {
    flexDirection: 'row',
    gap: 12,
    marginTop: 32,
    paddingTop: 24,
    borderTopWidth: 2,
    borderTopColor: '#F0F0F0',
  },
  cancelButton: {
    flex: 1,
  },
  submitButton: {
    flex: 1,
  },
  loadingOverlay: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
    backgroundColor: 'rgba(0, 0, 0, 0.3)',
    justifyContent: 'center',
    alignItems: 'center',
    borderRadius: 16,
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
  warningBox: {
    marginTop: 8,
    padding: 12,
    borderRadius: 8,
    borderWidth: 1,
  },
  warningText: {
    fontSize: 13,
    fontWeight: '500',
    lineHeight: 18,
  },
});


