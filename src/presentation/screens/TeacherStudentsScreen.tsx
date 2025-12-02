import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  TextInput,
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
  name: 'TeacherStudents';
  params: { courseId: string };
};

export const TeacherStudentsScreen: React.FC = () => {
  const route = useRoute<RouteProp>();
  const navigation = useNavigation<NavigationProp>();
  const { courseId } = route.params;
  const { colors } = useTheme();
  const container = DIContainer.getInstance();
  
  const { course, loading: courseLoading, error: courseError } = useCourse(
    container.getCourseByIdUseCase,
    courseId
  );
  
  const [students, setStudents] = useState<any[]>([]);
  const [loading, setLoading] = useState<boolean>(true);
  const [searchQuery, setSearchQuery] = useState('');
  const [filteredStudents, setFilteredStudents] = useState<any[]>([]);
  const [menuVisible, setMenuVisible] = useState(false);

  useEffect(() => {
    loadStudents();
  }, [courseId]);

  useEffect(() => {
    if (searchQuery.trim() === '') {
      setFilteredStudents(students);
    } else {
      const query = searchQuery.toLowerCase();
      const filtered = students.filter(
        (student) =>
          student.name?.toLowerCase().includes(query) ||
          student.email?.toLowerCase().includes(query)
      );
      setFilteredStudents(filtered);
    }
  }, [searchQuery, students]);

  const loadStudents = async () => {
    try {
      setLoading(true);
      // Obtener todas las membresías del curso donde el rol es estudiante
      const memberships = await container.getStudentsByCourseIdUseCase.execute(courseId);

      // Obtener los detalles de cada estudiante
      // membership.user_id ahora es el auth_id del usuario
      const studentPromises = memberships.map(async (membership) => {
        try {
          const user = await container.getUserByAuthIdUseCase.execute(membership.user_id);
          return {
            ...user,
            enrolled_at: membership.created_at || membership.enrolled_at,
            membership_id: membership._id,
          };
        } catch (error) {
          console.error(`Error loading user ${membership.user_id}:`, error);
          return null;
        }
      });

      const studentResults = await Promise.all(studentPromises);
      const validStudents = studentResults.filter((student) => student !== null);
      setStudents(validStudents);
      setFilteredStudents(validStudents);
    } catch (error) {
      console.error('Error loading students:', error);
    } finally {
      setLoading(false);
    }
  };

  const formatDate = (dateString: string) => {
    if (!dateString) return 'Fecha no disponible';
    const date = new Date(dateString);
    return date.toLocaleDateString('es-ES', {
      year: 'numeric',
      month: 'long',
      day: 'numeric',
    });
  };

  const getInitials = (name: string) => {
    if (!name) return '??';
    const parts = name.split(' ');
    if (parts.length >= 2) {
      return `${parts[0][0]}${parts[1][0]}`.toUpperCase();
    }
    return name.substring(0, 2).toUpperCase();
  };

  if (courseLoading || loading) {
    return (
      <View style={[styles.container, { backgroundColor: colors.background }]}>
        <Navbar />
        <View style={styles.loadingContainer}>
          <ActivityIndicator size="large" color={colors.primary} />
          <Text style={[styles.loadingText, { color: colors.textSecondary }]}>
            Cargando estudiantes...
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
          <TouchableOpacity
            style={[styles.backButton, { marginTop: 20 }]}
            onPress={() => navigation.goBack()}
          >
            <Text style={[styles.backText, { color: colors.primary }]}>← Volver</Text>
          </TouchableOpacity>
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

          {/* Header */}
          <View
            style={[
              styles.header,
              { backgroundColor: colors.surface, borderColor: colors.border },
            ]}
          >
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
                      {getInitials(student.name || 'Usuario')}
                    </Text>
                  </View>
                  <View style={styles.studentInfo}>
                    <Text style={[styles.studentName, { color: colors.text }]}>
                      {student.name || 'Usuario sin nombre'}
                    </Text>
                    <Text
                      style={[styles.studentEmail, { color: colors.textSecondary }]}
                    >
                      {student.email || 'Sin email'}
                    </Text>
                    {student.enrolled_at && (
                      <Text
                        style={[
                          styles.studentDate,
                          { color: colors.textSecondary },
                        ]}
                      >
                        Inscrito el {formatDate(student.enrolled_at)}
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
                {searchQuery.trim() !== ''
                  ? 'No se encontraron estudiantes con ese criterio de búsqueda.'
                  : 'No hay estudiantes inscritos en este curso.'}
              </Text>
            </View>
          )}
        </View>
      </ScrollView>

      <HamburgerMenu
        visible={menuVisible}
        onClose={() => setMenuVisible(false)}
        onContentPress={() => {
          navigation.navigate('TeacherContent', { courseId });
        }}
        onActivitiesPress={() => {
          navigation.navigate('TeacherActivities', { courseId });
        }}
        onGroupsPress={() => {
          navigation.navigate('TeacherGroups', { courseId });
        }}
        onStudentsPress={() => {
          // Ya estamos en estudiantes
        }}
        onCategoriesPress={() => {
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
  header: {
    marginBottom: 24,
    padding: 20,
    borderRadius: 12,
    borderWidth: 1,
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

