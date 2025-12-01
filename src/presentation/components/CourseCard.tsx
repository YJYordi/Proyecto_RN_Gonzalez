import React, { useEffect } from 'react';
import { View, Text, TouchableOpacity, StyleSheet, ActivityIndicator } from 'react-native';
import { Course } from '../../domain/entities';
import { useTheme } from '../hooks/ThemeContext';
import { useUser } from '../hooks/useUser';
import { DIContainer } from '../../di/container';

interface CourseCardProps {
  course: Course;
  onPress?: (courseId: string) => void;
}

// Función para obtener icono basado en el nombre del curso
const getCourseIcon = (courseName: string) => {
  const name = courseName.toLowerCase();
  if (name.includes('react') || name.includes('programación') || name.includes('programming')) {
    return '📱';
  }
  if (name.includes('diseño') || name.includes('design')) {
    return '🎨';
  }
  if (name.includes('marketing')) {
    return '📊';
  }
  return '📚';
};

/**
 * Componente reutilizable para mostrar una tarjeta de curso
 */
export const CourseCard: React.FC<CourseCardProps> = ({ course, onPress }) => {
  const { colors } = useTheme();
  const container = DIContainer.getInstance();
  
  // Cargar información del creador desde la tabla users
  // course.creator_id ahora es el auth_id del usuario
  useEffect(() => {
    if (course.creator_id) {
      console.log('🔍 CourseCard - Buscando creador con creator_id (auth_id):', course.creator_id);
    }
  }, [course.creator_id]);
  
  const { user: creator, loading: creatorLoading } = useUser(
    container.getUserByAuthIdUseCase,
    course.creator_id || null
  );

  const icon = getCourseIcon(course.name);

  return (
    <TouchableOpacity
      style={[styles.card, { backgroundColor: colors.surface }]}
      onPress={() => onPress?.(course._id)}
      activeOpacity={0.7}
    >
      {/* Imagen/Icono superior con gradiente azul */}
      <View style={[styles.courseImage, { backgroundColor: colors.primary }]}>
        <Text style={styles.courseIcon}>{icon}</Text>
      </View>

      {/* Contenido del curso */}
      <View style={styles.courseContent}>
        <Text style={[styles.courseTitle, { color: colors.text }]} numberOfLines={2}>
          {course.name}
        </Text>
        {creatorLoading ? (
          <View style={styles.loadingInstructor}>
            <ActivityIndicator size="small" color={colors.textSecondary} />
            <Text style={[styles.courseInstructor, { color: colors.textSecondary }]}>
              Cargando instructor...
            </Text>
          </View>
        ) : (
          <Text style={[styles.courseInstructor, { color: colors.textSecondary }]}>
            {creator?.name || 'Instructor no disponible'}
          </Text>
        )}

        {/* Footer con botón */}
        <View style={[styles.courseFooter, { borderTopColor: colors.border }]}>
          <TouchableOpacity
            style={[styles.btnCourse, { backgroundColor: colors.primary }]}
            onPress={() => onPress?.(course._id)}
            activeOpacity={0.8}
          >
            <Text style={[styles.btnCourseText, { color: colors.onPrimary }]}>Ver curso</Text>
          </TouchableOpacity>
        </View>
      </View>
    </TouchableOpacity>
  );
};

const styles = StyleSheet.create({
  card: {
    borderRadius: 16,
    overflow: 'hidden',
    width: '100%', // Ancho completo como en la imagen
    marginBottom: 24,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.08,
    shadowRadius: 12,
    elevation: 4,
  },
  courseImage: {
    width: '100%',
    height: 160,
    alignItems: 'center',
    justifyContent: 'center',
    padding: 20,
  },
  courseIcon: {
    fontSize: 64,
  },
  courseContent: {
    padding: 20,
    flex: 1,
  },
  courseTitle: {
    fontSize: 18,
    fontWeight: '700',
    marginBottom: 8,
    lineHeight: 25,
  },
  courseInstructor: {
    fontSize: 14,
    marginBottom: 12,
  },
  loadingInstructor: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    marginBottom: 12,
  },
  courseFooter: {
    flexDirection: 'row',
    justifyContent: 'flex-end',
    alignItems: 'center',
    marginTop: 'auto',
    paddingTop: 16,
    borderTopWidth: 1,
  },
  btnCourse: {
    paddingVertical: 8,
    paddingHorizontal: 16,
    borderRadius: 8,
  },
  btnCourseText: {
    fontSize: 14,
    fontWeight: '600',
  },
});

