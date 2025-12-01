import { useState, useEffect, useCallback } from 'react';
import { Category } from '../../domain/entities';
import { GetCategoriesByCourseIdUseCase, GetCategoryByIdUseCase } from '../../domain/usecases';

/**
 * Hook para obtener categorías por curso
 */
export const useCategoriesByCourse = (
  getCategoriesByCourseIdUseCase: GetCategoriesByCourseIdUseCase,
  courseId: string | null
) => {
  const [categories, setCategories] = useState<Category[]>([]);
  const [loading, setLoading] = useState<boolean>(false);
  const [error, setError] = useState<string | null>(null);

  const loadCategories = useCallback(async () => {
    if (!courseId) return;
    try {
      setLoading(true);
      setError(null);
      const categoriesData = await getCategoriesByCourseIdUseCase.execute(courseId);
      setCategories(categoriesData);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Error al cargar categorías');
    } finally {
      setLoading(false);
    }
  }, [courseId, getCategoriesByCourseIdUseCase]);

  useEffect(() => {
    if (courseId) {
      loadCategories();
    } else {
      setCategories([]);
    }
  }, [courseId, loadCategories]);

  return {
    categories,
    loading,
    error,
    refresh: loadCategories,
  };
};

/**
 * Hook para obtener una categoría por ID
 */
export const useCategory = (getCategoryByIdUseCase: GetCategoryByIdUseCase, categoryId: string | null) => {
  const [category, setCategory] = useState<Category | null>(null);
  const [loading, setLoading] = useState<boolean>(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (categoryId) {
      loadCategory();
    } else {
      setCategory(null);
    }
  }, [categoryId]);

  const loadCategory = async () => {
    if (!categoryId) return;
    try {
      setLoading(true);
      setError(null);
      const categoryData = await getCategoryByIdUseCase.execute(categoryId);
      setCategory(categoryData);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Error al cargar la categoría');
    } finally {
      setLoading(false);
    }
  };

  return {
    category,
    loading,
    error,
    refresh: loadCategory,
  };
};

