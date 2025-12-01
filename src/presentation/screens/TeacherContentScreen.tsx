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
import { DIContainer } from '../../di/container';
import { RootStackParamList } from '../navigation/types';

type NavigationProp = NativeStackNavigationProp<RootStackParamList>;
type RouteProp = {
  key: string;
  name: 'TeacherContent';
  params: { courseId: string };
};

const getContentIcon = (type: string) => {
  const icons: { [key: string]: string } = {
    document: '📄',
    video: '🎥',
    link: '🔗',
    text: '📝',
  };
  return icons[type] || '📎';
};

export const TeacherContentScreen: React.FC = () => {
  const route = useRoute<RouteProp>();
  const navigation = useNavigation<NavigationProp>();
  const { courseId } = route.params;
  const { colors } = useTheme();
  const container = DIContainer.getInstance();
  
  const { course, loading: courseLoading, error: courseError } = useCourse(
    container.getCourseByIdUseCase,
    courseId
  );
  
  const [content, setContent] = useState<any[]>([]);
  const [uploadModalVisible, setUploadModalVisible] = useState(false);
  const [contentTitle, setContentTitle] = useState('');
  const [contentDescription, setContentDescription] = useState('');
  const [contentType, setContentType] = useState('document');
  const [loading, setLoading] = useState(false);

  // TODO: Cuando exista una tabla de contenido en ROBLE, cargar desde ahí
  useEffect(() => {
    // Por ahora, el contenido está vacío
    setContent([]);
  }, [courseId]);

  const formatDate = (dateString: string) => {
    const date = new Date(dateString);
    return date.toLocaleDateString('es-ES', {
      year: 'numeric',
      month: 'long',
      day: 'numeric',
    });
  };

  const handleUploadContent = async () => {
    if (!contentTitle.trim()) {
      Alert.alert('Error', 'Por favor ingresa un título para el contenido');
      return;
    }
    
    // TODO: Cuando exista una tabla de contenido en ROBLE, implementar la creación
    Alert.alert(
      'Funcionalidad pendiente',
      'La tabla de contenido aún no está disponible en ROBLE. Esta funcionalidad se implementará cuando la tabla esté disponible.'
    );
    setUploadModalVisible(false);
    setContentTitle('');
    setContentDescription('');
    setContentType('document');
  };

  const handleEditContent = (contentId: string) => {
    Alert.alert('Editar', `Editar contenido ${contentId}`);
  };

  const handleDeleteContent = (contentId: string) => {
    Alert.alert(
      'Confirmar',
      '¿Estás seguro de que deseas eliminar este contenido?',
      [
        { text: 'Cancelar', style: 'cancel' },
        {
          text: 'Eliminar',
          style: 'destructive',
          onPress: async () => {
            // TODO: Cuando exista una tabla de contenido en ROBLE, implementar la eliminación
            Alert.alert('Funcionalidad pendiente', 'La eliminación de contenido se implementará cuando la tabla esté disponible.');
          },
        },
      ]
    );
  };

  if (courseLoading) {
    return (
      <View style={[styles.container, { backgroundColor: colors.background }]}>
        <Navbar />
        <View style={styles.loadingContainer}>
          <ActivityIndicator size="large" color={colors.primary} />
          <Text style={[styles.loadingText, { color: colors.textSecondary }]}>
            Cargando contenido...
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
            <View style={styles.headerActions}>
              <Text style={[styles.title, { color: colors.text }]}>
                Contenido General del Curso
              </Text>
              <Button
                title="Subir Contenido"
                onPress={() => setUploadModalVisible(true)}
                variant="primary"
                style={styles.uploadButton}
              />
            </View>
            <Text style={[styles.subtitle, { color: colors.textSecondary }]}>
              {course.name}
            </Text>
          </View>

          {/* Content List */}
          {content.length > 0 ? (
            <View style={styles.contentList}>
              {content.map((item) => (
                <View
                  key={item._id}
                  style={[
                    styles.contentCard,
                    { backgroundColor: colors.surface, borderColor: colors.border },
                  ]}
                >
                  <View style={styles.contentIcon}>
                    <Text style={styles.contentIconText}>{getContentIcon(item.type)}</Text>
                  </View>
                  <View style={styles.contentDetails}>
                    <Text style={[styles.contentTitle, { color: colors.text }]}>
                      {item.title}
                    </Text>
                    <Text
                      style={[styles.contentDescription, { color: colors.textSecondary }]}
                    >
                      {item.description || 'Sin descripción'}
                    </Text>
                    <View style={styles.contentMeta}>
                      <Text style={[styles.contentType, { color: colors.textSecondary }]}>
                        {item.type}
                      </Text>
                      <Text style={[styles.contentDate, { color: colors.textSecondary }]}>
                        📅 {formatDate(item.created_at)}
                      </Text>
                    </View>
                    {item.url && (
                      <Text
                        style={[styles.contentLink, { color: colors.primary }]}
                        onPress={() => {}}
                      >
                        Ver contenido
                      </Text>
                    )}
                  </View>
                  <View style={styles.contentActions}>
                    <TouchableOpacity
                      style={styles.actionButton}
                      onPress={() => handleEditContent(item._id)}
                      activeOpacity={0.7}
                    >
                      <Text style={[styles.actionText, { color: colors.primary }]}>
                        Editar
                      </Text>
                    </TouchableOpacity>
                    <TouchableOpacity
                      style={styles.actionButton}
                      onPress={() => handleDeleteContent(item._id)}
                      activeOpacity={0.7}
                    >
                      <Text style={[styles.actionText, { color: colors.error }]}>
                        Eliminar
                      </Text>
                    </TouchableOpacity>
                  </View>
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
              <Text style={[styles.emptyText, { color: colors.textSecondary }]}>
                No hay contenido general subido aún.
              </Text>
            </View>
          )}
        </View>
      </ScrollView>

      {/* Upload Modal */}
      <Modal
        visible={uploadModalVisible}
        transparent
        animationType="slide"
        onRequestClose={() => setUploadModalVisible(false)}
      >
        <View style={styles.modalOverlay}>
          <ScrollView
            contentContainerStyle={styles.modalScrollContent}
            keyboardShouldPersistTaps="handled"
          >
            <View
              style={[
                styles.modalContent,
                { backgroundColor: colors.surface, borderColor: colors.border },
              ]}
            >
              <View style={styles.modalHeader}>
                <Text style={[styles.modalTitle, { color: colors.text }]}>
                  Subir Contenido General
                </Text>
                <TouchableOpacity onPress={() => setUploadModalVisible(false)}>
                  <Text style={styles.closeIcon}>✕</Text>
                </TouchableOpacity>
              </View>
              <View style={styles.modalBody}>
                <View style={styles.formGroup}>
                  <Text style={[styles.modalLabel, { color: colors.text }]}>
                    Título del contenido *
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
                    placeholder="Ej: Material de apoyo, Guía de estudio"
                    placeholderTextColor={colors.textSecondary}
                    value={contentTitle}
                    onChangeText={setContentTitle}
                  />
                </View>
                <View style={styles.formGroup}>
                  <Text style={[styles.modalLabel, { color: colors.text }]}>Descripción</Text>
                  <TextInput
                    style={[
                      styles.modalTextArea,
                      {
                        backgroundColor: colors.inputBackground,
                        borderColor: colors.inputBorder,
                        color: colors.text,
                      },
                    ]}
                    placeholder="Describe el contenido..."
                    placeholderTextColor={colors.textSecondary}
                    value={contentDescription}
                    onChangeText={setContentDescription}
                    multiline
                    numberOfLines={4}
                    textAlignVertical="top"
                  />
                </View>
                <View style={styles.formGroup}>
                  <Text style={[styles.modalLabel, { color: colors.text }]}>
                    Tipo de contenido *
                  </Text>
                  <View style={styles.typeButtons}>
                    {['document', 'video', 'link', 'text'].map((type) => (
                      <TouchableOpacity
                        key={type}
                        style={[
                          styles.typeButton,
                          contentType === type && { backgroundColor: colors.primary },
                          { borderColor: colors.border },
                        ]}
                        onPress={() => setContentType(type)}
                        activeOpacity={0.7}
                      >
                        <Text
                          style={[
                            styles.typeButtonText,
                            contentType === type && { color: '#FFFFFF' },
                            contentType !== type && { color: colors.text },
                          ]}
                        >
                          {type.charAt(0).toUpperCase() + type.slice(1)}
                        </Text>
                      </TouchableOpacity>
                    ))}
                  </View>
                </View>
              </View>
              <View style={styles.modalActions}>
                <Button
                  title="Cancelar"
                  onPress={() => setUploadModalVisible(false)}
                  variant="secondary"
                  style={styles.modalCancelButton}
                />
                <Button
                  title="Subir Contenido"
                  onPress={handleUploadContent}
                  variant="primary"
                  style={styles.modalSubmitButton}
                />
              </View>
            </View>
          </ScrollView>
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
  uploadButton: {
    paddingHorizontal: 16,
    paddingVertical: 10,
  },
  subtitle: {
    fontSize: 16,
  },
  contentList: {
    gap: 16,
  },
  contentCard: {
    flexDirection: 'row',
    borderRadius: 12,
    padding: 16,
    borderWidth: 1,
    gap: 16,
  },
  contentIcon: {
    width: 60,
    height: 60,
    alignItems: 'center',
    justifyContent: 'center',
  },
  contentIconText: {
    fontSize: 32,
  },
  contentDetails: {
    flex: 1,
  },
  contentTitle: {
    fontSize: 18,
    fontWeight: '600',
    marginBottom: 8,
  },
  contentDescription: {
    fontSize: 14,
    marginBottom: 8,
    lineHeight: 20,
  },
  contentMeta: {
    flexDirection: 'row',
    gap: 12,
    marginBottom: 8,
  },
  contentType: {
    fontSize: 12,
    textTransform: 'capitalize',
  },
  contentDate: {
    fontSize: 12,
  },
  contentLink: {
    fontSize: 14,
    fontWeight: '500',
  },
  contentActions: {
    flexDirection: 'row',
    gap: 8,
    alignItems: 'flex-start',
  },
  actionButton: {
    paddingVertical: 8,
    paddingHorizontal: 12,
  },
  actionText: {
    fontSize: 14,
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
    textAlign: 'center',
  },
  modalOverlay: {
    flex: 1,
    backgroundColor: 'rgba(0, 0, 0, 0.5)',
    justifyContent: 'center',
    alignItems: 'center',
    padding: 20,
  },
  modalScrollContent: {
    flexGrow: 1,
    justifyContent: 'center',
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
  formGroup: {
    marginBottom: 20,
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
  modalTextArea: {
    borderWidth: 2,
    borderRadius: 12,
    paddingHorizontal: 16,
    paddingVertical: 14,
    fontSize: 16,
    minHeight: 100,
  },
  typeButtons: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
  },
  typeButton: {
    paddingHorizontal: 16,
    paddingVertical: 10,
    borderRadius: 20,
    borderWidth: 1,
  },
  typeButtonText: {
    fontSize: 14,
    fontWeight: '500',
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
});

