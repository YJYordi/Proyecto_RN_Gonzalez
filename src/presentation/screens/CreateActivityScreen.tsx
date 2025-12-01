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
import DateTimePicker from '@react-native-community/datetimepicker';
import { useRoute, useNavigation } from '@react-navigation/native';
import { NativeStackNavigationProp } from '@react-navigation/native-stack';
import { Navbar } from '../components/Navbar';
import { Button } from '../components/Button';
import { HamburgerMenu } from '../components/HamburgerMenu';
import { useTheme } from '../hooks/ThemeContext';
import { useCategoriesByCourse, useCategory } from '../hooks/useCategories';
import { DIContainer } from '../../di/container';
import { RootStackParamList } from '../navigation/types';

type NavigationProp = NativeStackNavigationProp<RootStackParamList>;
type RouteProp = {
  key: string;
  name: 'CreateActivity';
  params: { categoryId: string };
};

export const CreateActivityScreen: React.FC = () => {
  const route = useRoute<RouteProp>();
  const navigation = useNavigation<NavigationProp>();
  const { categoryId: routeCategoryId } = route.params;
  const { colors } = useTheme();
  const container = DIContainer.getInstance();
  
  // Obtener la categoría para obtener el courseId
  const { category, loading: categoryLoading } = useCategory(
    container.getCategoryByIdUseCase,
    routeCategoryId
  );
  
  const courseId = category?.course_id || '';
  const { categories, loading: categoriesLoading } = useCategoriesByCourse(
    container.getCategoriesByCourseIdUseCase,
    courseId
  );
  
  const [activityName, setActivityName] = useState('');
  const [activityDescription, setActivityDescription] = useState('');
  const [durationMinutes, setDurationMinutes] = useState('60');
  const [categoryId, setCategoryId] = useState(routeCategoryId);
  const [visibility, setVisibility] = useState(true);
  const [dueDate, setDueDate] = useState<Date | null>(null);
  const [showDatePicker, setShowDatePicker] = useState(false);
  const [showTimePicker, setShowTimePicker] = useState(false);
  const [loading, setLoading] = useState(false);
  const [menuVisible, setMenuVisible] = useState(false);

  // Si hay categorías y no hay categoryId seleccionado, seleccionar la primera
  useEffect(() => {
    if (categories.length > 0 && !categoryId) {
      setCategoryId(categories[0]._id);
    } else if (routeCategoryId) {
      setCategoryId(routeCategoryId);
    }
  }, [categories, routeCategoryId]);

  const handleCreateActivity = async () => {
    if (!activityName.trim()) {
      Alert.alert('Error', 'Por favor ingresa un nombre para la actividad');
      return;
    }

    if (!activityDescription.trim()) {
      Alert.alert('Error', 'Por favor ingresa una descripción');
      return;
    }

    const duration = parseInt(durationMinutes);
    if (isNaN(duration) || duration < 15 || duration > 480) {
      Alert.alert('Error', 'La duración debe estar entre 15 y 480 minutos');
      return;
    }

    if (!categoryId) {
      Alert.alert('Error', 'Por favor selecciona una categoría');
      return;
    }

    setLoading(true);
    try {
      const activityData: any = {
        name: activityName.trim(),
        description: activityDescription.trim(),
        duration_minutes: duration,
        category_id: categoryId,
        visibility,
      };

      // Agregar fecha de entrega si está configurada
      if (dueDate) {
        activityData.due_date = dueDate.toISOString();
      }

      const createdActivity = await container.createActivityUseCase.execute(activityData);
      
      // Obtener courseId desde la categoría
      const finalCourseId = category?.course_id || courseId;
      
      // Navegar al detalle de la categoría para ver la nueva actividad
      if (finalCourseId) {
        navigation.navigate('CategoryDetail', { categoryId, courseId: finalCourseId });
      } else {
        navigation.goBack();
      }
      
      // Mostrar mensaje de éxito después de navegar
      setTimeout(() => {
        Alert.alert('Éxito', `Actividad "${activityData.name}" creada exitosamente`);
      }, 300);
    } catch (error: any) {
      const errorMessage = error?.message || error?.toString() || 'No se pudo crear la actividad';
      Alert.alert('Error', errorMessage);
      console.error('Error creating activity:', error);
    } finally {
      setLoading(false);
    }
  };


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
                Crear Nueva Actividad
              </Text>
              <Text style={[styles.formSubtitle, { color: colors.textSecondary }]}>
                Agrega una nueva actividad a tu curso
              </Text>
            </View>

            <View style={styles.form}>
              <View style={styles.formGroup}>
                <Text style={[styles.label, { color: colors.text }]}>
                  Nombre de la actividad *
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
                  placeholder="Ej: Introducción a React Native"
                  placeholderTextColor={colors.textSecondary}
                  value={activityName}
                  onChangeText={setActivityName}
                />
              </View>

              <View style={styles.formGroup}>
                <Text style={[styles.label, { color: colors.text }]}>Descripción *</Text>
                <TextInput
                  style={[
                    styles.textArea,
                    {
                      backgroundColor: colors.inputBackground,
                      borderColor: colors.inputBorder,
                      color: colors.text,
                    },
                  ]}
                  placeholder="Describe el contenido y objetivos de la actividad..."
                  placeholderTextColor={colors.textSecondary}
                  value={activityDescription}
                  onChangeText={setActivityDescription}
                  multiline
                  numberOfLines={6}
                  textAlignVertical="top"
                />
              </View>

              <View style={styles.formGroup}>
                <Text style={[styles.label, { color: colors.text }]}>
                  Duración (minutos) *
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
                  placeholder="60"
                  placeholderTextColor={colors.textSecondary}
                  value={durationMinutes}
                  onChangeText={setDurationMinutes}
                  keyboardType="number-pad"
                />
                <Text style={[styles.hint, { color: colors.textSecondary }]}>
                  Duración estimada de la actividad en minutos (mínimo 15, máximo 480)
                </Text>
              </View>

              <View style={styles.formGroup}>
                <Text style={[styles.label, { color: colors.text }]}>Categoría *</Text>
                {categories.length > 0 ? (
                  <View style={styles.categoryButtons}>
                    {categories.map((category) => (
                      <TouchableOpacity
                        key={category._id}
                        style={[
                          styles.categoryButton,
                          categoryId === category._id && {
                            backgroundColor: colors.primary,
                          },
                          { borderColor: colors.border },
                        ]}
                        onPress={() => setCategoryId(category._id)}
                        activeOpacity={0.7}
                      >
                        <Text
                          style={[
                            styles.categoryButtonText,
                            categoryId === category._id && { color: '#FFFFFF' },
                            categoryId !== category._id && { color: colors.text },
                          ]}
                        >
                          {category.name}
                        </Text>
                      </TouchableOpacity>
                    ))}
                  </View>
                ) : (
                  <View
                    style={[
                      styles.noCategoriesAlert,
                      {
                        backgroundColor: colors.warning + '20',
                        borderColor: colors.warning,
                      },
                    ]}
                  >
                    <Text style={[styles.noCategoriesText, { color: colors.warning }]}>
                      No hay categorías disponibles. Crea una categoría primero.
                    </Text>
                  </View>
                )}
              </View>

              <View style={styles.formGroup}>
                <Text style={[styles.label, { color: colors.text }]}>
                  Fecha y hora de entrega (opcional)
                </Text>
                <View style={styles.dateTimeContainer}>
                  <TouchableOpacity
                    style={[
                      styles.dateTimeButton,
                      {
                        backgroundColor: colors.inputBackground,
                        borderColor: colors.inputBorder,
                      },
                    ]}
                    onPress={() => setShowDatePicker(true)}
                    activeOpacity={0.7}
                  >
                    <Text
                      style={[
                        styles.dateTimeButtonText,
                        { color: dueDate ? colors.text : colors.textSecondary },
                      ]}
                    >
                      {dueDate
                        ? dueDate.toLocaleDateString('es-ES', {
                            year: 'numeric',
                            month: 'long',
                            day: 'numeric',
                          })
                        : 'Seleccionar fecha'}
                    </Text>
                  </TouchableOpacity>
                  <TouchableOpacity
                    style={[
                      styles.dateTimeButton,
                      {
                        backgroundColor: colors.inputBackground,
                        borderColor: colors.inputBorder,
                      },
                    ]}
                    onPress={() => setShowTimePicker(true)}
                    activeOpacity={0.7}
                  >
                    <Text
                      style={[
                        styles.dateTimeButtonText,
                        { color: dueDate ? colors.text : colors.textSecondary },
                      ]}
                    >
                      {dueDate
                        ? dueDate.toLocaleTimeString('es-ES', {
                            hour: '2-digit',
                            minute: '2-digit',
                          })
                        : 'Seleccionar hora'}
                    </Text>
                  </TouchableOpacity>
                </View>
                {dueDate && (
                  <TouchableOpacity
                    onPress={() => setDueDate(null)}
                    style={styles.clearDateButton}
                  >
                    <Text style={[styles.clearDateText, { color: colors.error }]}>
                      Limpiar fecha
                    </Text>
                  </TouchableOpacity>
                )}
                <Text style={[styles.hint, { color: colors.textSecondary }]}>
                  Si se establece, los estudiantes no podrán entregar después de esta fecha
                </Text>
              </View>

              <View style={styles.formGroup}>
                <TouchableOpacity
                  style={styles.checkboxContainer}
                  onPress={() => setVisibility(!visibility)}
                  activeOpacity={0.7}
                >
                  <Text style={styles.checkboxIcon}>
                    {visibility ? '☑️' : '☐'}
                  </Text>
                  <Text style={[styles.checkboxLabel, { color: colors.text }]}>
                    Actividad visible para estudiantes
                  </Text>
                </TouchableOpacity>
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
                  title={loading ? 'Creando...' : 'Crear Actividad'}
                  onPress={handleCreateActivity}
                  variant="primary"
                  style={styles.submitButton}
                  disabled={categories.length === 0 || loading}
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

      {/* Native Date and Time Pickers */}
      {showDatePicker && (
        <DateTimePicker
          value={dueDate || new Date()}
          mode="date"
          display={Platform.OS === 'ios' ? 'spinner' : 'default'}
          onChange={(event, selectedDate) => {
            setShowDatePicker(false);
            if (event.type === 'set' && selectedDate) {
              const newDate = selectedDate;
              if (dueDate) {
                // Mantener la hora existente
                newDate.setHours(dueDate.getHours(), dueDate.getMinutes());
              }
              setDueDate(newDate);
              // Si no hay hora seleccionada, abrir el selector de hora
              if (!dueDate) {
                setTimeout(() => setShowTimePicker(true), 300);
              }
            }
          }}
          minimumDate={new Date()}
          locale="es-ES"
        />
      )}
      {showTimePicker && (
        <DateTimePicker
          value={dueDate || new Date()}
          mode="time"
          display={Platform.OS === 'ios' ? 'spinner' : 'default'}
          onChange={(event, selectedTime) => {
            setShowTimePicker(false);
            if (event.type === 'set' && selectedTime) {
              const newDate = dueDate || new Date();
              newDate.setHours(selectedTime.getHours(), selectedTime.getMinutes(), 0, 0);
              setDueDate(newDate);
            }
          }}
          locale="es-ES"
        />
      )}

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
  textArea: {
    borderWidth: 2,
    borderRadius: 12,
    paddingHorizontal: 16,
    paddingVertical: 14,
    fontSize: 16,
    minHeight: 120,
  },
  hint: {
    fontSize: 12,
    marginTop: 6,
  },
  categoryButtons: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 12,
  },
  categoryButton: {
    paddingVertical: 14,
    paddingHorizontal: 20,
    borderRadius: 12,
    borderWidth: 2,
    minWidth: 120,
  },
  categoryButtonText: {
    fontSize: 16,
    fontWeight: '500',
    textAlign: 'center',
  },
  noCategoriesAlert: {
    padding: 16,
    borderRadius: 12,
    borderWidth: 2,
  },
  noCategoriesText: {
    fontSize: 14,
    textAlign: 'center',
  },
  checkboxContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
  },
  checkboxIcon: {
    fontSize: 20,
  },
  checkboxLabel: {
    fontSize: 14,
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
  clearDateButton: {
    marginTop: 8,
    alignSelf: 'flex-start',
  },
  clearDateText: {
    fontSize: 14,
    fontWeight: '500',
  },
  dateTimeContainer: {
    flexDirection: 'row',
    gap: 12,
  },
  dateTimeButton: {
    flex: 1,
    borderWidth: 2,
    borderRadius: 12,
    paddingHorizontal: 16,
    paddingVertical: 14,
    justifyContent: 'center',
  },
  dateTimeButtonText: {
    fontSize: 16,
  },
});

