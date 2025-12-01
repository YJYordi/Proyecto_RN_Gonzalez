import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  TextInput,
} from 'react-native';
import { Navbar } from '../components/Navbar';
import { useTheme } from '../hooks/useTheme';

// Mock data
const mockStudents = {
  '1': [
    {
      _id: 'user_002',
      name: 'Carlos Ramírez',
      email: 'carlos.ramirez@example.com',
      enrolled_at: '2024-01-16T10:00:00Z',
    },
    {
      _id: 'user_003',
      name: 'Ana Martínez',
      email: 'ana.martinez@example.com',
      enrolled_at: '2024-01-17T14:00:00Z',
    },
    {
      _id: 'user_004',
      name: 'Luis Fernández',
      email: 'luis.fernandez@example.com',
      enrolled_at: '2024-01-18T09:00:00Z',
    },
    {
      _id: 'user_005',
      name: 'Sofía López',
      email: 'sofia.lopez@example.com',
      enrolled_at: '2024-01-19T11:00:00Z',
    },
    {
      _id: 'user_006',
      name: 'Diego Sánchez',
      email: 'diego.sanchez@example.com',
      enrolled_at: '2024-01-20T10:00:00Z',
    },
    {
      _id: 'user_007',
      name: 'Laura Torres',
      email: 'laura.torres@example.com',
      enrolled_at: '2024-01-21T14:00:00Z',
    },
    {
      _id: 'user_008',
      name: 'Roberto Bianchi',
      email: 'roberto.bianchi@example.com',
      enrolled_at: '2024-01-22T09:00:00Z',
    },
    {
      _id: 'user_009',
      name: 'María González',
      email: 'maria.gonzalez@example.com',
      enrolled_at: '2024-01-23T11:00:00Z',
    },
  ],
};

const mockCourses = {
  '1': {
    _id: '1',
    name: 'Introducción a React Native',
  },
};

interface StudentsScreenProps {
  courseId: string;
  onBackPress?: () => void;
  onCreateCoursePress?: () => void;
  onMyCoursesPress?: () => void;
  onProfilePress?: () => void;
}

export const StudentsScreen: React.FC<StudentsScreenProps> = ({
  courseId,
  onBackPress,
  onCreateCoursePress,
  onMyCoursesPress,
  onProfilePress,
}) => {
  const { colors } = useTheme();
  const [students, setStudents] = useState<any[]>([]);
  const [course, setCourse] = useState<any>(null);
  const [searchQuery, setSearchQuery] = useState('');
  const [filteredStudents, setFilteredStudents] = useState<any[]>([]);

  useEffect(() => {
    const courseData = mockCourses[courseId as keyof typeof mockCourses];
    setCourse(courseData);
    const courseStudents = mockStudents[courseId as keyof typeof mockStudents] || [];
    setStudents(courseStudents);
    setFilteredStudents(courseStudents);
  }, [courseId]);

  useEffect(() => {
    if (searchQuery.trim() === '') {
      setFilteredStudents(students);
    } else {
      const query = searchQuery.toLowerCase();
      const filtered = students.filter(
        (student) =>
          student.name.toLowerCase().includes(query) ||
          student.email.toLowerCase().includes(query)
      );
      setFilteredStudents(filtered);
    }
  }, [searchQuery, students]);

  const formatDate = (dateString: string) => {
    const date = new Date(dateString);
    return date.toLocaleDateString('es-ES', {
      year: 'numeric',
      month: 'long',
      day: 'numeric',
    });
  };

  const getInitials = (name: string) => {
    const parts = name.split(' ');
    if (parts.length >= 2) {
      return `${parts[0][0]}${parts[1][0]}`.toUpperCase();
    }
    return name.substring(0, 2).toUpperCase();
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
              Estudiantes del Curso
            </Text>
            <Text style={[styles.subtitle, { color: colors.textSecondary }]}>
              {course.name}
            </Text>
            <View style={styles.statsContainer}>
              <View
                style={[
                  styles.statBadge,
                  { backgroundColor: colors.primary + '20' },
                ]}
              >
                <Text style={[styles.statText, { color: colors.primary }]}>
                  {students.length} estudiante{students.length !== 1 ? 's' : ''}
                </Text>
              </View>
            </View>
          </View>

          {/* Search Bar */}
          <View
            style={[
              styles.searchContainer,
              {
                backgroundColor: colors.surface,
                borderColor: colors.border,
              },
            ]}
          >
            <Text style={styles.searchIcon}>🔍</Text>
            <TextInput
              style={[styles.searchInput, { color: colors.text }]}
              placeholder="Buscar por nombre o email..."
              placeholderTextColor={colors.textSecondary}
              value={searchQuery}
              onChangeText={setSearchQuery}
            />
            {searchQuery.length > 0 && (
              <TouchableOpacity
                onPress={() => setSearchQuery('')}
                activeOpacity={0.7}
              >
                <Text style={styles.clearIcon}>✕</Text>
              </TouchableOpacity>
            )}
          </View>

          {/* Students List */}
          {filteredStudents.length > 0 ? (
            <View style={styles.studentsList}>
              {filteredStudents.map((student) => (
                <View
                  key={student._id}
                  style={[
                    styles.studentCard,
                    {
                      backgroundColor: colors.surface,
                      borderColor: colors.border,
                    },
                  ]}
                >
                  <View
                    style={[
                      styles.avatar,
                      { backgroundColor: colors.primary },
                    ]}
                  >
                    <Text style={styles.avatarText}>
                      {getInitials(student.name)}
                    </Text>
                  </View>
                  <View style={styles.studentInfo}>
                    <Text style={[styles.studentName, { color: colors.text }]}>
                      {student.name}
                    </Text>
                    <Text
                      style={[styles.studentEmail, { color: colors.textSecondary }]}
                    >
                      {student.email}
                    </Text>
                    <Text
                      style={[
                        styles.studentDate,
                        { color: colors.textSecondary },
                      ]}
                    >
                      Inscrito el {formatDate(student.enrolled_at)}
                    </Text>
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
                {searchQuery.trim() !== ''
                  ? 'No se encontraron estudiantes con ese criterio de búsqueda.'
                  : 'No hay estudiantes inscritos en este curso.'}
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
    marginBottom: 16,
  },
  statsContainer: {
    flexDirection: 'row',
    gap: 8,
  },
  statBadge: {
    paddingHorizontal: 16,
    paddingVertical: 8,
    borderRadius: 20,
  },
  statText: {
    fontSize: 14,
    fontWeight: '600',
  },
  searchContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    borderRadius: 12,
    paddingHorizontal: 16,
    paddingVertical: 12,
    marginBottom: 24,
    borderWidth: 1,
    gap: 12,
  },
  searchIcon: {
    fontSize: 20,
  },
  searchInput: {
    flex: 1,
    fontSize: 16,
  },
  clearIcon: {
    fontSize: 18,
    color: '#999',
  },
  studentsList: {
    gap: 12,
  },
  studentCard: {
    flexDirection: 'row',
    alignItems: 'center',
    borderRadius: 16,
    padding: 16,
    borderWidth: 1,
    gap: 16,
  },
  avatar: {
    width: 56,
    height: 56,
    borderRadius: 28,
    alignItems: 'center',
    justifyContent: 'center',
  },
  avatarText: {
    color: '#FFFFFF',
    fontSize: 18,
    fontWeight: '700',
  },
  studentInfo: {
    flex: 1,
  },
  studentName: {
    fontSize: 18,
    fontWeight: '600',
    marginBottom: 4,
  },
  studentEmail: {
    fontSize: 14,
    marginBottom: 4,
  },
  studentDate: {
    fontSize: 12,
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

