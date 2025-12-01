import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  TextInput,
  Linking,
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
import { useAuth } from '../auth/AuthContext';

type NavigationProp = NativeStackNavigationProp<RootStackParamList>;
type RouteProp = {
  key: string;
  name: 'Classmates';
  params: { courseId: string };
};

export const ClassmatesScreen: React.FC = () => {
  const route = useRoute<RouteProp>();
  const navigation = useNavigation<NavigationProp>();
  const { courseId } = route.params;
  const { colors } = useTheme();
  const { userId } = useAuth(); // userId es el auth_id del usuario logueado
  const container = DIContainer.getInstance();
  
  const { course, loading: courseLoading, error: courseError } = useCourse(
    container.getCourseByIdUseCase,
    courseId
  );
  
  const [classmates, setClassmates] = useState<any[]>([]);
  const [loading, setLoading] = useState<boolean>(true);
  const [searchQuery, setSearchQuery] = useState('');
  const [filteredClassmates, setFilteredClassmates] = useState<any[]>([]);
  const [menuVisible, setMenuVisible] = useState(false);

  useEffect(() => {
    loadClassmates();
  }, [courseId, userId]);

  const loadClassmates = async () => {
    if (!courseId || !userId) return;
    
    try {
      setLoading(true);
      const databaseService = container.getDatabaseService();
      
      // Obtener todas las membresías del curso donde el rol es estudiante
      const memberships = await databaseService.read('course_memberships', {
        course_id: courseId,
        role: 'estudiante',
      });

      // Obtener los detalles de cada compañero
      // membership.user_id ahora es el auth_id del usuario
      const classmatePromises = memberships
        .filter((membership: any) => membership.user_id !== userId) // Excluir al usuario actual
        .map(async (membership: any) => {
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

      const classmateResults = await Promise.all(classmatePromises);
      const validClassmates = classmateResults.filter((classmate) => classmate !== null);
      setClassmates(validClassmates);
      setFilteredClassmates(validClassmates);
    } catch (error) {
      console.error('Error loading classmates:', error);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (searchQuery.trim() === '') {
      setFilteredClassmates(classmates);
    } else {
      const query = searchQuery.toLowerCase();
      const filtered = classmates.filter(
        (classmate) =>
          classmate.name.toLowerCase().includes(query) ||
          classmate.email.toLowerCase().includes(query)
      );
      setFilteredClassmates(filtered);
    }
  }, [searchQuery, classmates]);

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

  const handleEmailPress = (email: string) => {
    Linking.openURL(`mailto:${email}`);
  };

  const handlePhonePress = (phone: string) => {
    Linking.openURL(`tel:${phone}`);
  };

  if (courseLoading || loading) {
    return (
      <View style={[styles.container, { backgroundColor: colors.background }]}>
        <Navbar />
        <View style={styles.loadingContainer}>
          <ActivityIndicator size="large" color={colors.primary} />
          <Text style={[styles.loadingText, { color: colors.textSecondary }]}>
            Cargando compañeros...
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
            onPress={() => navigation.goBack()}
            activeOpacity={0.7}
          >
            <Text style={styles.backIcon}>←</Text>
            <Text style={[styles.backText, { color: colors.primary }]}>
              Volver
            </Text>
          </TouchableOpacity>

          {/* Hamburger Menu Button */}
          <TouchableOpacity
            style={[styles.hamburgerButton, { backgroundColor: colors.primary }]}
            onPress={() => setMenuVisible(true)}
            activeOpacity={0.7}
          >
            <Text style={styles.hamburgerIcon}>☰</Text>
          </TouchableOpacity>

          {/* Header */}
          <View style={styles.header}>
            <Text style={[styles.title, { color: colors.text }]}>
              Compañeros del Curso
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
                  {classmates.length} compañero{classmates.length !== 1 ? 's' : ''}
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

          {/* Classmates List */}
          {filteredClassmates.length > 0 ? (
            <View style={styles.classmatesList}>
              {filteredClassmates.map((classmate) => (
                <View
                  key={classmate._id}
                  style={[
                    styles.classmateCard,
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
                      {getInitials(classmate.name)}
                    </Text>
                  </View>
                  <View style={styles.classmateInfo}>
                    <Text style={[styles.classmateName, { color: colors.text }]}>
                      {classmate.name}
                    </Text>
                    <TouchableOpacity
                      onPress={() => handleEmailPress(classmate.email)}
                      activeOpacity={0.7}
                    >
                      <Text
                        style={[styles.classmateEmail, { color: colors.primary }]}
                      >
                        📧 {classmate.email}
                      </Text>
                    </TouchableOpacity>
                    <Text
                      style={[
                        styles.classmateDate,
                        { color: colors.textSecondary },
                      ]}
                    >
                      Inscrito el {formatDate(classmate.enrolled_at)}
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
                  ? 'No se encontraron compañeros con ese criterio de búsqueda.'
                  : 'No hay otros compañeros inscritos en este curso.'}
              </Text>
            </View>
          )}
        </View>
      </ScrollView>

      <HamburgerMenu
        visible={menuVisible}
        onClose={() => setMenuVisible(false)}
        onContentPress={() => {
          setMenuVisible(false);
          navigation.navigate('CourseContent', { courseId });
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
          // Ya estamos en compañeros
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
  hamburgerButton: {
    position: 'absolute',
    top: 20,
    right: 20,
    width: 50,
    height: 50,
    borderRadius: 25,
    justifyContent: 'center',
    alignItems: 'center',
    elevation: 3,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.25,
    shadowRadius: 3.84,
    zIndex: 10,
  },
  hamburgerIcon: {
    fontSize: 24,
    color: '#FFFFFF',
    fontWeight: 'bold',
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
  classmatesList: {
    gap: 12,
  },
  classmateCard: {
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
  classmateInfo: {
    flex: 1,
  },
  classmateName: {
    fontSize: 18,
    fontWeight: '600',
    marginBottom: 6,
  },
  classmateEmail: {
    fontSize: 14,
    marginBottom: 4,
    fontWeight: '500',
  },
  classmatePhone: {
    fontSize: 14,
    marginBottom: 4,
    fontWeight: '500',
  },
  classmateDate: {
    fontSize: 12,
    marginTop: 4,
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

