import { useState, useEffect } from 'react';
import { Course } from '../../domain/entities';
import { GetCourseByIdUseCase } from '../../domain/usecases';

/**
 * Hook para obtener un curso por ID
 */
export const useCourse = (getCourseByIdUseCase: GetCourseByIdUseCase, courseId: string | null) => {
  const [course, setCourse] = useState<Course | null>(null);
  const [loading, setLoading] = useState<boolean>(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (courseId) {
      loadCourse();
    } else {
      setCourse(null);
    }
  }, [courseId]);

  const loadCourse = async () => {
    if (!courseId) return;
    try {
      setLoading(true);
      setError(null);
      const courseData = await getCourseByIdUseCase.execute(courseId);
      setCourse(courseData);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Error al cargar el curso');
    } finally {
      setLoading(false);
    }
  };

  return {
    course,
    loading,
    error,
    refresh: loadCourse,
  };
};

