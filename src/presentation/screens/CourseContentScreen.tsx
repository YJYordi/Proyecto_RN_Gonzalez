import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  ActivityIndicator,
} from 'react-native';
import { useRoute, useNavigation } from '@react-navigation/native';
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
  name: 'CourseContent';
  params: { courseId: string };
};

// Mock content data - TODO: Reemplazar con hook de contenido cuando esté disponible
const mockContent = {
  '1': [
    {
      _id: 'content_001',
      title: 'Guía de Instalación',
      description: 'Documento con los pasos detallados para instalar React Native',
      type: 'document',
      created_at: '2024-01-16T10:00:00Z',
    },
    {
      _id: 'content_002',
      title: 'Video Introductorio',
      description: 'Video explicativo sobre los conceptos básicos',
      type: 'video',
      url: 'https://example.com/video',
      created_at: '2024-01-17T14:00:00Z',
    },
  ],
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

export const CourseContentScreen: React.FC = () => {
  const route = useRoute<RouteProp>();
  const navigation = useNavigation<NavigationProp>();
  const { courseId } = route.params;
  const { colors } = useTheme();
  const container = DIContainer.getInstance();
  const { course, loading: courseLoading, error: courseError } = useCourse(
    container.getCourseByIdUseCase,
    courseId
  );
  const [menuVisible, setMenuVisible] = useState(false);
  const [content, setContent] = useState<any[]>([]);

  useEffect(() => {
    // TODO: Reemplazar con hook de contenido cuando esté disponible
    const courseContent = mockContent[courseId as keyof typeof mockContent] || [];
    setContent(courseContent);
  }, [courseId]);

  const formatDate = (dateString: string | Date) => {
    const date = dateString instanceof Date ? dateString : new Date(dateString);
    return date.toLocaleDateString('es-ES', {
      year: 'numeric',
      month: 'long',
      day: 'numeric',
    });
  };

  if (courseLoading) {
    return (
      <View style={[styles.container, { backgroundColor: colors.background }]}>
        <Navbar />
        <View style={styles.loadingContainer}>
          <ActivityIndicator size="large" color={colors.primary} />
          <Text style={[styles.loadingText, { color: colors.textSecondary }]}>
            Cargando curso...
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
            onPress={() => navigation.navigate('MyCourses')}
            activeOpacity={0.7}
          >
            <Text style={styles.backIcon}>←</Text>
            <Text style={[styles.backText, { color: colors.primary }]}>
              Volver a mis cursos
            </Text>
          </TouchableOpacity>

          {/* Course Header */}
          <View
            style={[
              styles.courseHeader,
              { backgroundColor: colors.surface, borderColor: colors.border },
            ]}
          >
            <Text style={[styles.courseTitle, { color: colors.text }]}>
              {course.name}
            </Text>
            <View style={styles.courseMeta}>
              <View style={styles.metaItem}>
                <Text style={styles.metaIcon}>📅</Text>
                <Text style={[styles.metaText, { color: colors.textSecondary }]}>
                  {formatDate(course.created_at)}
                </Text>
              </View>
            </View>
          </View>

          {/* Hamburger Menu Button */}
          <TouchableOpacity
            style={[styles.hamburgerButton, { backgroundColor: colors.primary }]}
            onPress={() => setMenuVisible(true)}
            activeOpacity={0.7}
          >
            <Text style={styles.hamburgerIcon}>☰</Text>
          </TouchableOpacity>

          {/* Course Content */}
          <View
            style={[
              styles.section,
              { backgroundColor: colors.surface, borderColor: colors.border },
            ]}
          >
            <Text style={[styles.sectionTitle, { color: colors.text }]}>
              Contenido General del Curso
            </Text>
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
                        <TouchableOpacity
                          style={styles.viewButton}
                          onPress={() => {}}
                          activeOpacity={0.7}
                        >
                          <Text style={[styles.viewButtonText, { color: colors.primary }]}>
                            Ver contenido →
                          </Text>
                        </TouchableOpacity>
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

          {/* Course Description */}
          <View
            style={[
              styles.section,
              { backgroundColor: colors.surface, borderColor: colors.border },
            ]}
          >
            <Text style={[styles.sectionTitle, { color: colors.text }]}>Descripción</Text>
            <Text style={[styles.description, { color: colors.textSecondary }]}>
              {course.description}
            </Text>
          </View>
        </View>
      </ScrollView>

      <HamburgerMenu
        visible={menuVisible}
        onClose={() => setMenuVisible(false)}
        onContentPress={() => {
          setMenuVisible(false);
          // Ya estamos en contenido
        }}
        onActivitiesPress={() => {
          setMenuVisible(false);
          navigation.navigate('StudentActivities', { courseId });
        }}
        onGroupsPress={() => {
          setMenuVisible(false);
          navigation.navigate('ViewGroups', { courseId });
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
  courseHeader: {
    borderRadius: 16,
    padding: 24,
    marginBottom: 20,
    borderWidth: 1,
  },
  courseTitle: {
    fontSize: 28,
    fontWeight: '700',
    marginBottom: 16,
  },
  courseMeta: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 16,
  },
  metaItem: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
  },
  metaIcon: {
    fontSize: 16,
  },
  metaText: {
    fontSize: 14,
  },
  hamburgerButton: {
    position: 'absolute',
    top: 20,
    right: 20,
    width: 50,
    height: 50,
    borderRadius: 25,
    alignItems: 'center',
    justifyContent: 'center',
    elevation: 5,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.25,
    shadowRadius: 3.84,
    zIndex: 10,
  },
  hamburgerIcon: {
    fontSize: 24,
    color: '#FFFFFF',
  },
  section: {
    borderRadius: 16,
    padding: 24,
    marginBottom: 20,
    borderWidth: 1,
  },
  sectionTitle: {
    fontSize: 20,
    fontWeight: '700',
    marginBottom: 16,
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
  viewButton: {
    marginTop: 8,
  },
  viewButtonText: {
    fontSize: 14,
    fontWeight: '600',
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
  description: {
    fontSize: 16,
    lineHeight: 24,
  },
});

