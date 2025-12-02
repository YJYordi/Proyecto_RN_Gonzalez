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
import { useRoute, useNavigation, useFocusEffect } from '@react-navigation/native';
import { NativeStackNavigationProp } from '@react-navigation/native-stack';
import { Navbar } from '../components/Navbar';
import { HamburgerMenu } from '../components/HamburgerMenu';
import { Button } from '../components/Button';
import { useTheme } from '../hooks/ThemeContext';
import { useCourse } from '../hooks/useCourse';
import { useCategoriesByCourse } from '../hooks/useCategories';
import { useAuth } from '../auth/AuthContext';
import { DIContainer } from '../../di/container';
import { RootStackParamList } from '../navigation/types';
import { useCallback } from 'react';

type NavigationProp = NativeStackNavigationProp<RootStackParamList>;
type RouteProp = {
  key: string;
  name: 'TeacherContent';
  params: { courseId: string };
};

const getContentIcon = (type: string) => {
  const icons: { [key: string]: string } = {
    file: '📄',
    url: '🔗',
    text: '📝',
  };
  return icons[type] || '📎';
};

export const TeacherContentScreen: React.FC = () => {
  const route = useRoute<RouteProp>();
  const navigation = useNavigation<NavigationProp>();
  const { courseId } = route.params;
  const { colors } = useTheme();
  const { userId } = useAuth();
  const container = DIContainer.getInstance();
  
  const { course, loading: courseLoading, error: courseError } = useCourse(
    container.getCourseByIdUseCase,
    courseId
  );
  const { categories } = useCategoriesByCourse(
    container.getCategoriesByCourseIdUseCase,
    courseId
  );
  
  const [content, setContent] = useState<any[]>([]);
  const [uploadModalVisible, setUploadModalVisible] = useState(false);
  const [menuVisible, setMenuVisible] = useState(false);
  const [editingContentId, setEditingContentId] = useState<string | null>(null);
  const [contentTitle, setContentTitle] = useState('');
  const [contentDescription, setContentDescription] = useState('');
  const [contentType, setContentType] = useState<'file' | 'url' | 'text'>('text');
  const [contentValue, setContentValue] = useState('');
  const [selectedCategoryId, setSelectedCategoryId] = useState<string | null>(null);
  const [isVisible, setIsVisible] = useState(true);
  const [loading, setLoading] = useState(false);
  const [contentLoading, setContentLoading] = useState(false);

  const loadContent = useCallback(async () => {
    if (!courseId) return;
    
    try {
      setContentLoading(true);
      const contents = await container.getContentsByCourseIdUseCase.execute(courseId);
      // Ordenar por order si existe, sino por fecha de creación
      contents.sort((a, b) => {
        if (a.order !== undefined && b.order !== undefined) {
          return a.order - b.order;
        }
        return new Date(b.created_at).getTime() - new Date(a.created_at).getTime();
      });
      setContent(contents);
    } catch (error: any) {
      console.error('Error loading content:', error);
      setContent([]);
    } finally {
      setContentLoading(false);
    }
  }, [courseId, container]);

  useFocusEffect(
    useCallback(() => {
      loadContent();
    }, [loadContent])
  );

  const formatDate = (dateString: string) => {
    const date = new Date(dateString);
    return date.toLocaleDateString('es-ES', {
      year: 'numeric',
      month: 'long',
      day: 'numeric',
    });
  };

  const resetForm = () => {
    setContentTitle('');
    setContentDescription('');
    setContentValue('');
    setContentType('text');
    setSelectedCategoryId(null);
    setIsVisible(true);
    setEditingContentId(null);
  };

  const handleUploadContent = async () => {
    if (!contentTitle.trim()) {
      Alert.alert('Error', 'Por favor ingresa un título para el contenido');
      return;
    }

    if (!userId) {
      Alert.alert('Error', 'No se pudo identificar al usuario');
      return;
    }

    // Validar según el tipo
    if (contentType === 'url' && !contentValue.trim()) {
      Alert.alert('Error', 'Por favor ingresa una URL válida');
      return;
    }
    if (contentType === 'url' && contentValue.trim()) {
      // Validar formato básico de URL
      const urlPattern = /^(https?:\/\/)?([\da-z\.-]+)\.([a-z\.]{2,6})([\/\w \.-]*)*\/?$/;
      if (!urlPattern.test(contentValue.trim())) {
        Alert.alert('Error', 'Por favor ingresa una URL válida (ejemplo: https://ejemplo.com)');
        return;
      }
    }
    if (contentType === 'text' && !contentValue.trim()) {
      Alert.alert('Error', 'Por favor ingresa el texto del contenido');
      return;
    }
    if (contentType === 'file' && !contentValue.trim()) {
      Alert.alert('Error', 'Por favor ingresa la URL o ruta del archivo');
      return;
    }
    if (contentType === 'file' && contentValue.trim()) {
      // Validar formato básico de URL para archivos
      const urlPattern = /^(https?:\/\/)?([\da-z\.-]+)\.([a-z\.]{2,6})([\/\w \.-]*)*\/?$/;
      if (!urlPattern.test(contentValue.trim())) {
        Alert.alert('Error', 'Por favor ingresa una URL válida para el archivo (ejemplo: https://ejemplo.com/archivo.pdf)');
        return;
      }
    }

    try {
      setLoading(true);
      
      if (editingContentId) {
        // Actualizar contenido existente
        await container.updateContentUseCase.execute(editingContentId, {
          title: contentTitle.trim(),
          description: contentDescription.trim() || undefined,
          type: contentType,
          content: contentValue.trim(),
          category_id: selectedCategoryId || undefined,
          is_visible: isVisible,
        });
        Alert.alert('Éxito', 'Contenido actualizado exitosamente');
      } else {
        // Crear nuevo contenido
        await container.createContentUseCase.execute({
          course_id: courseId,
          category_id: selectedCategoryId || undefined,
          title: contentTitle.trim(),
          description: contentDescription.trim() || undefined,
          type: contentType,
          content: contentValue.trim(),
          created_by: userId,
          is_visible: isVisible,
        });
        Alert.alert('Éxito', 'Contenido creado exitosamente');
      }
      
      setUploadModalVisible(false);
      resetForm();
      loadContent();
    } catch (error: any) {
      console.error('Error saving content:', error);
      Alert.alert('Error', error?.message || `No se pudo ${editingContentId ? 'actualizar' : 'crear'} el contenido`);
    } finally {
      setLoading(false);
    }
  };

  const handleEditContent = async (contentId: string) => {
    try {
      setLoading(true);
      const contentItem = await container.getContentByIdUseCase.execute(contentId);
      
      if (!contentItem) {
        Alert.alert('Error', 'Contenido no encontrado');
        return;
      }

      // Cargar datos en el formulario
      setEditingContentId(contentId);
      setContentTitle(contentItem.title);
      setContentDescription(contentItem.description || '');
      setContentType(contentItem.type);
      setContentValue(contentItem.content);
      setSelectedCategoryId(contentItem.category_id || null);
      setIsVisible(contentItem.is_visible);
      setUploadModalVisible(true);
    } catch (error: any) {
      console.error('Error loading content for edit:', error);
      Alert.alert('Error', error?.message || 'No se pudo cargar el contenido para editar');
    } finally {
      setLoading(false);
    }
  };

  const handleDeleteContent = async (contentId: string) => {
    Alert.alert(
      'Confirmar',
      '¿Estás seguro de que deseas eliminar este contenido?',
      [
        { text: 'Cancelar', style: 'cancel' },
        {
          text: 'Eliminar',
          style: 'destructive',
          onPress: async () => {
            try {
              setLoading(true);
              await container.deleteContentUseCase.execute(contentId);
              Alert.alert('Éxito', 'Contenido eliminado exitosamente');
              loadContent();
            } catch (error: any) {
              console.error('Error deleting content:', error);
              Alert.alert('Error', error?.message || 'No se pudo eliminar el contenido');
            } finally {
              setLoading(false);
            }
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
                Contenido General del Curso
              </Text>
              <Button
                title="Subir Contenido"
                onPress={() => {
                  resetForm();
                  setUploadModalVisible(true);
                }}
                variant="primary"
                style={styles.uploadButton}
              />
            </View>
            <Text style={[styles.subtitle, { color: colors.textSecondary }]}>
              {course.name}
            </Text>
          </View>

          {/* Content List */}
          {contentLoading ? (
            <View style={styles.loadingContainer}>
              <ActivityIndicator size="large" color={colors.primary} />
              <Text style={[styles.loadingText, { color: colors.textSecondary }]}>
                Cargando contenido...
              </Text>
            </View>
          ) : content.length > 0 ? (
            <View style={styles.contentList}>
              {content.map((item) => (
                <View
                  key={item._id}
                  style={[
                    styles.contentCard,
                    { backgroundColor: colors.surface, borderColor: colors.border },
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
                    {(item.type === 'url' || item.type === 'file') && (
                      <TouchableOpacity
                        onPress={() => {
                          if (item.type === 'url' || item.type === 'file') {
                            // Aquí podrías abrir el enlace o archivo
                            Alert.alert('Contenido', `URL: ${item.content}`);
                          }
                        }}
                      >
                        <Text style={[styles.contentLink, { color: colors.primary }]}>
                          {item.type === 'url' ? 'Abrir URL' : 'Ver archivo'}
                        </Text>
                      </TouchableOpacity>
                    )}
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
                  {editingContentId ? 'Editar Contenido' : 'Crear Contenido'}
                </Text>
                <TouchableOpacity
                  onPress={() => {
                    setUploadModalVisible(false);
                    resetForm();
                  }}
                >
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
                    Categoría (opcional)
                  </Text>
                  <View style={styles.categorySelector}>
                    <TouchableOpacity
                      style={[
                        styles.categorySelectButton,
                        {
                          backgroundColor: colors.inputBackground,
                          borderColor: colors.inputBorder,
                        },
                      ]}
                      onPress={() => {
                        // Mostrar selector de categoría
                        if (categories.length === 0) {
                          Alert.alert('Info', 'No hay categorías disponibles en este curso');
                          return;
                        }
                        Alert.alert(
                          'Seleccionar categoría',
                          'Elige una categoría o deja sin categoría',
                          [
                            { text: 'Sin categoría', onPress: () => setSelectedCategoryId(null) },
                            ...categories.map((cat) => ({
                              text: cat.name,
                              onPress: () => setSelectedCategoryId(cat._id),
                            })),
                            { text: 'Cancelar', style: 'cancel' },
                          ]
                        );
                      }}
                      activeOpacity={0.7}
                    >
                      <Text
                        style={[
                          styles.categorySelectText,
                          {
                            color: selectedCategoryId
                              ? colors.text
                              : colors.textSecondary,
                          },
                        ]}
                      >
                        {selectedCategoryId
                          ? categories.find((c) => c._id === selectedCategoryId)?.name ||
                            'Categoría seleccionada'
                          : 'Seleccionar categoría (opcional)'}
                      </Text>
                      {selectedCategoryId && (
                        <TouchableOpacity
                          onPress={(e) => {
                            e.stopPropagation();
                            setSelectedCategoryId(null);
                          }}
                          style={styles.removeCategoryButton}
                        >
                          <Text style={[styles.removeCategoryText, { color: colors.error }]}>
                            ✕
                          </Text>
                        </TouchableOpacity>
                      )}
                    </TouchableOpacity>
                  </View>
                  {selectedCategoryId && (
                    <Text style={[styles.categoryHint, { color: colors.textSecondary }]}>
                      Este contenido aparecerá en la pantalla de la categoría seleccionada
                    </Text>
                  )}
                </View>
                <View style={styles.formGroup}>
                  <Text style={[styles.modalLabel, { color: colors.text }]}>
                    Tipo de contenido *
                  </Text>
                  <View style={styles.typeButtons}>
                    {(['file', 'url', 'text'] as const).map((type) => {
                      const isSelected = contentType === type;
                      return (
                        <TouchableOpacity
                          key={type}
                          style={[
                            styles.typeButton,
                            isSelected && { backgroundColor: colors.primary },
                            !isSelected && { backgroundColor: colors.surface },
                            { borderColor: isSelected ? colors.primary : colors.border },
                          ]}
                          onPress={() => {
                            setContentType(type);
                            setContentValue('');
                          }}
                          activeOpacity={0.7}
                        >
                          <Text
                            style={[
                              styles.typeButtonText,
                              isSelected && { color: '#FFFFFF' },
                              !isSelected && { color: colors.text },
                            ]}
                          >
                            {type === 'file' ? '📄 Archivo' : type === 'url' ? '🔗 URL' : '📝 Texto'}
                          </Text>
                        </TouchableOpacity>
                      );
                    })}
                  </View>
                </View>
                <View style={styles.formGroup}>
                  <Text style={[styles.modalLabel, { color: colors.text }]}>
                    {contentType === 'file' ? 'URL del archivo *' : contentType === 'url' ? 'URL *' : 'Contenido de texto *'}
                  </Text>
                  {contentType === 'text' ? (
                    <TextInput
                      style={[
                        styles.modalTextArea,
                        {
                          backgroundColor: colors.inputBackground,
                          borderColor: colors.inputBorder,
                          color: colors.text,
                        },
                      ]}
                      placeholder={contentType === 'file' ? 'https://ejemplo.com/archivo.pdf' : contentType === 'url' ? 'https://ejemplo.com' : 'Escribe el texto aquí...'}
                      placeholderTextColor={colors.textSecondary}
                      value={contentValue}
                      onChangeText={setContentValue}
                      multiline
                      numberOfLines={6}
                      textAlignVertical="top"
                    />
                  ) : (
                    <TextInput
                      style={[
                        styles.modalInput,
                        {
                          backgroundColor: colors.inputBackground,
                          borderColor: colors.inputBorder,
                          color: colors.text,
                        },
                      ]}
                      placeholder={contentType === 'file' ? 'https://ejemplo.com/archivo.pdf' : 'https://ejemplo.com'}
                      placeholderTextColor={colors.textSecondary}
                      value={contentValue}
                      onChangeText={setContentValue}
                      keyboardType={contentType === 'url' ? 'url' : 'default'}
                      autoCapitalize="none"
                    />
                  )}
                </View>
                <View style={styles.formGroup}>
                  <View style={styles.visibilityRow}>
                    <Text style={[styles.modalLabel, { color: colors.text }]}>
                      Visible para estudiantes
                    </Text>
                    <TouchableOpacity
                      style={[
                        styles.switch,
                        isVisible && { backgroundColor: colors.primary },
                        !isVisible && { backgroundColor: colors.textSecondary + '40' },
                      ]}
                      onPress={() => setIsVisible(!isVisible)}
                      activeOpacity={0.7}
                    >
                      <View
                        style={[
                          styles.switchThumb,
                          isVisible && styles.switchThumbActive,
                          !isVisible && styles.switchThumbInactive,
                        ]}
                      />
                    </TouchableOpacity>
                  </View>
                  <Text style={[styles.visibilityHint, { color: colors.textSecondary }]}>
                    {isVisible
                      ? 'Los estudiantes podrán ver este contenido'
                      : 'Este contenido estará oculto para los estudiantes'}
                  </Text>
                </View>
              </View>
              <View style={styles.modalActions}>
                <Button
                  title="Cancelar"
                  onPress={() => {
                    setUploadModalVisible(false);
                    resetForm();
                  }}
                  variant="secondary"
                  style={styles.modalCancelButton}
                  disabled={loading}
                />
                <Button
                  title={
                    loading
                      ? editingContentId
                        ? 'Actualizando...'
                        : 'Creando...'
                      : editingContentId
                      ? 'Actualizar Contenido'
                      : 'Crear Contenido'
                  }
                  onPress={handleUploadContent}
                  variant="primary"
                  style={styles.modalSubmitButton}
                  disabled={loading}
                />
              </View>
            </View>
          </ScrollView>
        </View>
      </Modal>

      <HamburgerMenu
        visible={menuVisible}
        onClose={() => setMenuVisible(false)}
        onContentPress={() => {
          setMenuVisible(false);
          // Ya estamos en contenido
        }}
        onActivitiesPress={() => {
          setMenuVisible(false);
          navigation.navigate('TeacherActivities', { courseId });
        }}
        onGroupsPress={() => {
          setMenuVisible(false);
          navigation.navigate('TeacherGroups', { courseId });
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
  contentLink: {
    fontSize: 14,
    fontWeight: '500',
    marginTop: 4,
  },
  contentText: {
    fontSize: 14,
    marginTop: 8,
    lineHeight: 20,
    padding: 12,
    borderRadius: 8,
  },
  contentActions: {
    flexDirection: 'row',
    gap: 8,
    marginTop: 8,
    alignItems: 'center',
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
  visibilityRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 8,
  },
  switch: {
    width: 50,
    height: 30,
    borderRadius: 15,
    justifyContent: 'center',
    paddingHorizontal: 2,
  },
  switchThumb: {
    width: 26,
    height: 26,
    borderRadius: 13,
    backgroundColor: '#FFFFFF',
  },
  switchThumbActive: {
    alignSelf: 'flex-end',
  },
  switchThumbInactive: {
    alignSelf: 'flex-start',
  },
  visibilityHint: {
    fontSize: 12,
    fontStyle: 'italic',
  },
  categorySelector: {
    marginBottom: 4,
  },
  categorySelectButton: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    borderWidth: 2,
    borderRadius: 12,
    paddingHorizontal: 16,
    paddingVertical: 14,
    minHeight: 50,
  },
  categorySelectText: {
    fontSize: 16,
    flex: 1,
  },
  removeCategoryButton: {
    padding: 4,
    marginLeft: 8,
  },
  removeCategoryText: {
    fontSize: 18,
    fontWeight: '600',
  },
  categoryHint: {
    fontSize: 12,
    fontStyle: 'italic',
    marginTop: 4,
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

