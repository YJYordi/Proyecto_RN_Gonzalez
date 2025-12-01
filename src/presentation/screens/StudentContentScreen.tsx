import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
} from 'react-native';
import { Navbar } from '../components/Navbar';
import { useTheme } from '../hooks/useTheme';

// Mock data - mismo que TeacherContentScreen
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
    {
      _id: 'content_003',
      title: 'Recursos Adicionales',
      description: 'Enlaces útiles para profundizar en el tema',
      type: 'link',
      url: 'https://reactnative.dev/docs/getting-started',
      created_at: '2024-01-18T09:00:00Z',
    },
  ],
};

const mockCourses = {
  '1': {
    _id: '1',
    name: 'Introducción a React Native',
  },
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

interface StudentContentScreenProps {
  courseId: string;
  onBackPress?: () => void;
  onCreateCoursePress?: () => void;
  onMyCoursesPress?: () => void;
  onProfilePress?: () => void;
}

export const StudentContentScreen: React.FC<StudentContentScreenProps> = ({
  courseId,
  onBackPress,
  onCreateCoursePress,
  onMyCoursesPress,
  onProfilePress,
}) => {
  const { colors } = useTheme();
  const [content, setContent] = useState<any[]>([]);
  const [course, setCourse] = useState<any>(null);

  useEffect(() => {
    const courseData = mockCourses[courseId as keyof typeof mockCourses];
    setCourse(courseData);
    const courseContent = mockContent[courseId as keyof typeof mockContent] || [];
    setContent(courseContent);
  }, [courseId]);

  const formatDate = (dateString: string) => {
    const date = new Date(dateString);
    return date.toLocaleDateString('es-ES', {
      year: 'numeric',
      month: 'long',
      day: 'numeric',
    });
  };

  if (!course) {
    return (
      <View style={[styles.container, { backgroundColor: colors.background }]}>
        <Text style={{ color: colors.text }}>Curso no encontrado</Text>
      </View>
    );
  }

  return (
    <View style={[styles.container, { backgroundColor: colors.background }]}>
      <Navbar
        onHomePress={onBackPress}
        onCreateCoursePress={onCreateCoursePress}
        onMyCoursesPress={onMyCoursesPress}
        onProfilePress={onProfilePress}
      />

      <ScrollView style={styles.scrollView}>
        <View style={styles.content}>
          {/* Back Button */}
          <TouchableOpacity
            style={styles.backButton}
            onPress={onBackPress}
            activeOpacity={0.7}
          >
            <Text style={[styles.backText, { color: colors.primary }]}>
              ← Volver
            </Text>
          </TouchableOpacity>

          {/* Header */}
          <View style={styles.header}>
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
      </ScrollView>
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

