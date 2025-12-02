import React, { useState, useCallback } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  ActivityIndicator,
  Linking,
  Alert,
} from 'react-native';
import { useRoute, useNavigation, useFocusEffect } from '@react-navigation/native';
import { NativeStackNavigationProp } from '@react-navigation/native-stack';
import { Navbar } from '../components/Navbar';
import { HamburgerMenu } from '../components/HamburgerMenu';
import { useTheme } from '../hooks/ThemeContext';
import { useCourse } from '../hooks/useCourse';
import { DIContainer } from '../../di/container';
import { RootStackParamList } from '../navigation/types';

type NavigationProp = NativeStackNavigationProp<RootStackParamList>;
type RouteProp = {
  key: string;
  name: 'StudentContent';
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

export const StudentContentScreen: React.FC = () => {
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
  const [contentLoading, setContentLoading] = useState(false);
  const [menuVisible, setMenuVisible] = useState(false);

  const loadContent = useCallback(async () => {
    if (!courseId) return;
    
    try {
      setContentLoading(true);
      const contents = await container.getContentsByCourseIdUseCase.execute(courseId);
      // Filtrar solo contenido visible y ordenar
      const visibleContents = contents
        .filter((c) => c.is_visible)
        .sort((a, b) => {
          if (a.order !== undefined && b.order !== undefined) {
            return a.order - b.order;
          }
          return new Date(b.created_at).getTime() - new Date(a.created_at).getTime();
        });
      setContent(visibleContents);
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

  const formatDate = (date: Date | string) => {
    const dateObj = typeof date === 'string' ? new Date(date) : date;
    return dateObj.toLocaleDateString('es-ES', {
      year: 'numeric',
      month: 'long',
      day: 'numeric',
    });
  };

  const handleOpenContent = async (item: any) => {
    if (item.type === 'url' || item.type === 'file') {
      try {
        const canOpen = await Linking.canOpenURL(item.content);
        if (canOpen) {
          await Linking.openURL(item.content);
        } else {
          Alert.alert('Error', 'No se puede abrir este enlace');
        }
      } catch (error) {
        Alert.alert('Error', 'No se pudo abrir el enlace');
      }
    }
  };

  if (courseLoading || contentLoading) {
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
              onPress={() => navigation.navigate('CourseContent', { courseId })}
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
            <Text style={[styles.title, { color: colors.text }]}>
              Contenido General del Curso
            </Text>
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
                  <View style={[styles.contentIcon, { backgroundColor: colors.inputBackground }]}>
                    <Text style={styles.contentIconText}>{getContentIcon(item.type)}</Text>
                  </View>
                  <View style={styles.contentDetails}>
                    <View style={styles.contentTitleRow}>
                      <Text style={[styles.contentTitle, { color: colors.text }]}>
                        {item.title}
                      </Text>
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
                        📅 {formatDate(item.created_at)}
                      </Text>
                    </View>
                    {(item.type === 'url' || item.type === 'file') && (
                      <TouchableOpacity
                        style={styles.viewButton}
                        onPress={() => handleOpenContent(item)}
                        activeOpacity={0.7}
                      >
                        <Text style={[styles.viewButtonText, { color: colors.primary }]}>
                          {item.type === 'url' ? 'Abrir URL →' : 'Ver archivo →'}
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
                No hay contenido general disponible aún.
              </Text>
            </View>
          )}
        </View>
      </ScrollView>

      <HamburgerMenu
        visible={menuVisible}
        onClose={() => setMenuVisible(false)}
        onContentPress={() => {
          // Ya estamos en contenido
        }}
        onActivitiesPress={() => {
          navigation.navigate('StudentActivities', { courseId });
        }}
        onGroupsPress={() => {
          navigation.navigate('ViewGroups', { courseId });
        }}
        onCategoriesPress={() => {
          navigation.navigate('StudentCategories', { courseId });
        }}
        onGradesPress={() => {
          navigation.navigate('StudentGrades', { courseId });
        }}
        onClassmatesPress={() => {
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
  viewButton: {
    marginTop: 8,
  },
  viewButtonText: {
    fontSize: 14,
    fontWeight: '600',
  },
  contentText: {
    fontSize: 14,
    marginTop: 8,
    lineHeight: 20,
    padding: 12,
    borderRadius: 8,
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
});

