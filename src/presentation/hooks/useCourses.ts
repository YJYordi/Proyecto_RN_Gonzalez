import { useState, useEffect } from 'react';
import { Course } from '../../domain/entities';
import { GetAllCoursesUseCase } from '../../domain/usecases';

/**
 * Hook personalizado para gestionar la lógica de cursos
 */
export const useCourses = (getAllCoursesUseCase: GetAllCoursesUseCase) => {
  const [courses, setCourses] = useState<Course[]>([]);
  const [loading, setLoading] = useState<boolean>(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    loadCourses();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const loadCourses = async () => {
    try {
      setLoading(true);
      setError(null);
      const coursesData = await getAllCoursesUseCase.execute();
      setCourses(coursesData);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Error desconocido');
    } finally {
      setLoading(false);
    }
  };

  return {
    courses,
    loading,
    error,
    refresh: loadCourses,
  };
};

