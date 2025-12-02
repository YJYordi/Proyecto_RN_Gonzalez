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
import { useTheme } from '../hooks/ThemeContext';
import { useAuth } from '../auth/AuthContext';
import { useActivity } from '../hooks/useActivities';
import { DIContainer } from '../../di/container';
import { RootStackParamList } from '../navigation/types';

type NavigationProp = NativeStackNavigationProp<RootStackParamList>;
type RouteProp = {
  key: string;
  name: 'SubmitActivity';
  params: { activityId: string; courseId: string };
};

export const SubmitActivityScreen: React.FC = () => {
  const route = useRoute<RouteProp>();
  const navigation = useNavigation<NavigationProp>();
  const { activityId, courseId } = route.params;
  const { colors } = useTheme();
  const { userId } = useAuth();
  const container = DIContainer.getInstance();

  const { activity, loading: activityLoading, error: activityError } = useActivity(
    container.getActivityByIdUseCase,
    activityId
  );

  const [submissionType, setSubmissionType] = useState<'file' | 'url' | 'text'>('text');
  const [content, setContent] = useState('');
  const [loading, setLoading] = useState(false);
  const [existingSubmission, setExistingSubmission] = useState<any>(null);
  const [loadingSubmission, setLoadingSubmission] = useState(true);
  const [isTeacher, setIsTeacher] = useState<boolean>(false);

  // Cargar entrega existente si existe
  useEffect(() => {
    const loadExistingSubmission = async () => {
      if (!userId || !activityId) {
        setLoadingSubmission(false);
        return;
      }

      try {
        setLoadingSubmission(true);
        const submissions = await container.getActivitySubmissionByActivityIdAndUserIdUseCase.execute(
          activityId,
          userId
        );
        if (submissions.length > 0) {
          const latestSubmission = submissions.sort(
            (a, b) => new Date(b.submitted_at).getTime() - new Date(a.submitted_at).getTime()
          )[0];
          setExistingSubmission(latestSubmission);
          setSubmissionType(latestSubmission.type);
          setContent(latestSubmission.content);
        }
      } catch (error) {
        console.error('Error loading existing submission:', error);
      } finally {
        setLoadingSubmission(false);
      }
    };

    loadExistingSubmission();
  }, [userId, activityId, container]);

  // Verificar si el usuario es profesor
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

  // Verificar si la actividad está oculta para estudiantes
  useEffect(() => {
    if (activity && !isTeacher && activity.visibility === false) {
      Alert.alert(
        'Acceso denegado',
        'Esta actividad no está disponible para estudiantes.',
        [
          {
            text: 'Volver',
            onPress: () => navigation.goBack(),
          },
        ]
      );
    }
  }, [activity, isTeacher, navigation]);

  const isDueDatePassed = (dueDate?: Date): boolean => {
    if (!dueDate) return false;
    return new Date() > new Date(dueDate);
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

  const validateContent = (): boolean => {
    if (!content.trim()) {
      Alert.alert('Error', 'Por favor, completa el contenido de tu entrega.');
      return false;
    }

    if (submissionType === 'url' || submissionType === 'file') {
      try {
        const url = content.trim();
        // Validar que tenga protocolo
        if (!url.startsWith('http://') && !url.startsWith('https://')) {
          Alert.alert('Error', 'Por favor, ingresa una URL válida que comience con http:// o https://');
          return false;
        }
        new URL(url);
      } catch {
        Alert.alert('Error', 'Por favor, ingresa una URL válida.');
        return false;
      }
    }

    return true;
  };

  const handleSubmit = async () => {
    if (!userId || !activity) {
      Alert.alert('Error', 'No se pudo procesar la entrega.');
      return;
    }

    // Validar fecha de entrega (tanto para crear como para editar)
    if (activity.due_date && isDueDatePassed(activity.due_date)) {
      Alert.alert(
        'Entrega cerrada',
        existingSubmission
          ? 'La fecha de entrega ya ha pasado. No puedes editar tu entrega.'
          : 'La fecha de entrega para esta actividad ya ha pasado.'
      );
      return;
    }

    if (!validateContent()) {
      return;
    }

    setLoading(true);
    try {
      const submissionData = {
        activity_id: activityId,
        user_id: userId,
        type: submissionType,
        content: content.trim(),
      };

      if (existingSubmission) {
        // Actualizar entrega existente
        await container.updateActivitySubmissionUseCase.execute(existingSubmission._id, {
          type: submissionType,
          content: content.trim(),
        });
        Alert.alert('Éxito', 'Entrega actualizada correctamente.');
      } else {
        // Crear nueva entrega
        await container.createActivitySubmissionUseCase.execute(submissionData);
        Alert.alert('Éxito', 'Entrega realizada correctamente.');
      }

      navigation.goBack();
    } catch (error: any) {
      console.error('Error submitting activity:', error);
      Alert.alert('Error', error?.message || 'No se pudo realizar la entrega.');
    } finally {
      setLoading(false);
    }
  };

  if (activityLoading || loadingSubmission) {
    return (
      <View style={[styles.container, { backgroundColor: colors.background }]}>
        <Navbar />
        <View style={styles.loadingContainer}>
          <ActivityIndicator size="large" color={colors.primary} />
          <Text style={[styles.loadingText, { color: colors.textSecondary }]}>
            Cargando actividad...
          </Text>
        </View>
      </View>
    );
  }

  if (activityError || !activity) {
    return (
      <View style={[styles.container, { backgroundColor: colors.background }]}>
        <Navbar />
        <View style={styles.errorContainer}>
          <Text style={[styles.errorText, { color: colors.error }]}>
            {activityError || 'Actividad no encontrada'}
          </Text>
          <Button
            title="Volver"
            onPress={() => navigation.goBack()}
            variant="primary"
            style={styles.backButton}
          />
        </View>
      </View>
    );
  }

  const isExpired = activity.due_date && isDueDatePassed(activity.due_date);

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
          {/* Header with Back Button */}
          <View
            style={[
              styles.headerRow,
              { backgroundColor: colors.surface, borderColor: colors.border },
            ]}
          >
            <TouchableOpacity
              style={styles.backButton}
              onPress={() => navigation.goBack()}
              activeOpacity={0.7}
            >
              <Text style={[styles.backText, { color: colors.primary }]}>
                ← Volver
              </Text>
            </TouchableOpacity>
          </View>

          {/* Activity Details */}
          <View
            style={[
              styles.activityCard,
              { backgroundColor: colors.surface, borderColor: colors.border },
            ]}
          >
            <Text style={[styles.activityTitle, { color: colors.text }]}>
              {activity.name}
            </Text>
            <Text style={[styles.activityDescription, { color: colors.textSecondary }]}>
              {activity.description}
            </Text>
            <View style={styles.activityMeta}>
              {activity.duration_minutes && (
                <Text style={[styles.metaText, { color: colors.textSecondary }]}>
                  ⏱️ Duración: {activity.duration_minutes} minutos
                </Text>
              )}
              {activity.due_date && (
                <Text
                  style={[
                    styles.metaText,
                    {
                      color: isExpired ? colors.error : colors.textSecondary,
                      fontWeight: '600',
                    },
                  ]}
                >
                  ⏰ Entrega: {formatDateTime(new Date(activity.due_date))}
                </Text>
              )}
            </View>
            {isExpired && (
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
            {existingSubmission && (
              <View
                style={[
                  styles.existingBadge,
                  {
                    backgroundColor: isExpired
                      ? colors.error + '20'
                      : colors.success + '20',
                    borderColor: isExpired ? colors.error : colors.success,
                  },
                ]}
              >
                <Text
                  style={[
                    styles.existingText,
                    { color: isExpired ? colors.error : colors.success },
                  ]}
                >
                  {isExpired
                    ? '⚠️ Ya tienes una entrega realizada (no se puede editar)'
                    : '✓ Ya tienes una entrega realizada (puedes editarla)'}
                </Text>
                <Text style={[styles.existingDate, { color: colors.textSecondary }]}>
                  Entregada el: {formatDateTime(new Date(existingSubmission.submitted_at))}
                </Text>
                {!isExpired && (
                  <Text style={[styles.editHint, { color: colors.textSecondary }]}>
                    Puedes modificar tu entrega hasta la fecha límite
                  </Text>
                )}
                {!isExpired && existingSubmission.type && (
                  <Text style={[styles.editHint, { color: colors.textSecondary, marginTop: 4 }]}>
                    Tipo actual: {existingSubmission.type === 'file' ? '📄 Archivo' : existingSubmission.type === 'url' ? '🔗 URL' : '📝 Texto'}
                  </Text>
                )}
              </View>
            )}
          </View>

          {/* Submission Form */}
          {!isExpired && (
            <View
              style={[
                styles.formSection,
                { backgroundColor: colors.surface, borderColor: colors.border },
              ]}
            >
              <View
                style={[
                  styles.formHeader,
                  { borderBottomColor: colors.border },
                ]}
              >
                <Text style={[styles.formTitle, { color: colors.text }]}>
                  {existingSubmission ? 'Actualizar Entrega' : 'Realizar Entrega'}
                </Text>
                <Text style={[styles.formSubtitle, { color: colors.textSecondary }]}>
                  {existingSubmission
                    ? 'Modifica tu entrega antes de la fecha límite'
                    : 'Completa los datos para entregar tu actividad'}
                </Text>
              </View>

              <View style={styles.form}>
                {/* Type Selection */}
                <View style={styles.formGroup}>
                  <Text style={[styles.label, { color: colors.text }]}>
                    Tipo de entrega *
                  </Text>
                  <View style={styles.typeButtons}>
                    {(['file', 'url', 'text'] as const).map((type) => {
                      const isSelected = submissionType === type;
                      return (
                        <TouchableOpacity
                          key={type}
                          style={[
                            styles.typeButton,
                            {
                              backgroundColor: isSelected ? colors.primary : colors.inputBackground,
                              borderColor: isSelected ? colors.primary : colors.border,
                            },
                          ]}
                          onPress={() => {
                            setSubmissionType(type);
                            // Limpiar contenido al cambiar de tipo (excepto si hay entrega existente)
                            if (!existingSubmission) {
                              setContent('');
                            }
                          }}
                          activeOpacity={0.7}
                        >
                          <Text
                            style={[
                              styles.typeButtonText,
                              {
                                color: isSelected ? '#FFFFFF' : colors.text,
                                fontWeight: isSelected ? '600' : '500',
                              },
                            ]}
                            numberOfLines={1}
                            allowFontScaling={false}
                          >
                            {(() => {
                              if (type === 'file') return '📄 Archivo';
                              if (type === 'url') return '🔗 URL';
                              return '📝 Texto';
                            })()}
                          </Text>
                        </TouchableOpacity>
                      );
                    })}
                  </View>
                </View>

                {/* Content Input */}
                <View style={styles.formGroup}>
                  <Text style={[styles.label, { color: colors.text }]}>
                    {submissionType === 'file'
                      ? 'URL del archivo *'
                      : submissionType === 'url'
                      ? 'URL *'
                      : 'Contenido de texto *'}
                  </Text>
                  {submissionType === 'text' ? (
                    <TextInput
                      style={[
                        styles.textArea,
                        {
                          backgroundColor: colors.inputBackground,
                          borderColor: colors.inputBorder,
                          color: colors.text,
                        },
                      ]}
                      value={content}
                      onChangeText={setContent}
                      placeholder="Escribe tu respuesta aquí..."
                      placeholderTextColor={colors.textSecondary}
                      multiline
                      numberOfLines={8}
                      textAlignVertical="top"
                    />
                  ) : (
                    <TextInput
                      style={[
                        styles.input,
                        {
                          backgroundColor: colors.inputBackground,
                          borderColor: colors.inputBorder,
                          color: colors.text,
                        },
                      ]}
                      value={content}
                      onChangeText={setContent}
                      placeholder={
                        submissionType === 'file'
                          ? 'https://ejemplo.com/archivo.pdf'
                          : 'https://ejemplo.com'
                      }
                      placeholderTextColor={colors.textSecondary}
                      keyboardType="url"
                      autoCapitalize="none"
                      autoCorrect={false}
                    />
                  )}
                  <Text style={[styles.hint, { color: colors.textSecondary }]}>
                    {submissionType === 'file'
                      ? 'Pega la URL donde está alojado tu archivo (Google Drive, Dropbox, OneDrive, etc.). Asegúrate de que el enlace sea público o compartido.'
                      : submissionType === 'url'
                      ? 'Pega la URL de tu trabajo o proyecto (ejemplo: https://mi-proyecto.com)'
                      : 'Escribe tu respuesta directamente aquí. Puedes usar múltiples líneas.'}
                  </Text>
                </View>

                {/* Form Actions */}
                <View
                  style={[
                    styles.formActions,
                    { borderTopColor: colors.border },
                  ]}
                >
                  <Button
                    title="Cancelar"
                    onPress={() => navigation.goBack()}
                    variant="secondary"
                    style={styles.cancelButton}
                    disabled={loading}
                  />
                  <Button
                    title={
                      loading
                        ? 'Enviando...'
                        : existingSubmission
                        ? 'Actualizar Entrega'
                        : 'Entregar'
                    }
                    onPress={handleSubmit}
                    variant="primary"
                    style={styles.submitButton}
                    disabled={loading || isExpired || !content.trim()}
                  />
                </View>
                {!content.trim() && (
                  <Text style={[styles.requiredHint, { color: colors.textSecondary }]}>
                    * Completa el campo de contenido para poder entregar
                  </Text>
                )}
              </View>
            </View>
          )}
        </View>
      </ScrollView>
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
  activityCard: {
    borderRadius: 16,
    padding: 20,
    borderWidth: 1,
    marginBottom: 24,
  },
  activityTitle: {
    fontSize: 24,
    fontWeight: '700',
    marginBottom: 12,
  },
  activityDescription: {
    fontSize: 16,
    lineHeight: 24,
    marginBottom: 16,
  },
  activityMeta: {
    gap: 8,
  },
  metaText: {
    fontSize: 14,
  },
  expiredBadge: {
    marginTop: 12,
    paddingVertical: 8,
    paddingHorizontal: 12,
    borderRadius: 8,
    borderWidth: 1,
    alignItems: 'center',
  },
  expiredText: {
    fontSize: 12,
    fontWeight: '600',
  },
  existingBadge: {
    marginTop: 12,
    paddingVertical: 12,
    paddingHorizontal: 16,
    borderRadius: 8,
    borderWidth: 1,
  },
  existingText: {
    fontSize: 14,
    fontWeight: '600',
    marginBottom: 4,
  },
  existingDate: {
    fontSize: 12,
    marginTop: 4,
  },
  editHint: {
    fontSize: 12,
    fontStyle: 'italic',
    marginTop: 4,
  },
  formSection: {
    borderRadius: 16,
    padding: 24,
    borderWidth: 1,
    marginBottom: 20,
  },
  formHeader: {
    marginBottom: 32,
    paddingBottom: 24,
    borderBottomWidth: 2,
  },
  formTitle: {
    fontSize: 28,
    fontWeight: '700',
    marginBottom: 8,
  },
  formSubtitle: {
    fontSize: 16,
    lineHeight: 20,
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
    height: 56,
    borderRadius: 12,
    paddingHorizontal: 16,
    paddingVertical: 14,
    fontSize: 16,
    borderWidth: 2,
  },
  textArea: {
    minHeight: 180,
    borderRadius: 12,
    padding: 16,
    paddingVertical: 14,
    fontSize: 16,
    borderWidth: 2,
    lineHeight: 24,
  },
  hint: {
    fontSize: 12,
    lineHeight: 18,
    marginTop: 6,
  },
  typeButtons: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
  },
  typeButton: {
    paddingVertical: 8,
    paddingHorizontal: 14,
    borderRadius: 20,
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 1,
    overflow: 'hidden',
    minWidth: 90,
  },
  typeButtonText: {
    fontSize: 13,
    fontWeight: '500',
    textAlign: 'center',
    includeFontPadding: false,
  },
  formActions: {
    flexDirection: 'row',
    gap: 12,
    marginTop: 32,
    paddingTop: 24,
    borderTopWidth: 2,
  },
  cancelButton: {
    flex: 1,
  },
  submitButton: {
    flex: 1,
  },
  requiredHint: {
    fontSize: 12,
    fontStyle: 'italic',
    textAlign: 'center',
    marginTop: 8,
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
    fontSize: 16,
    textAlign: 'center',
    marginBottom: 20,
  },
});

