import { useState, useEffect, useCallback } from 'react';
import { Activity } from '../../domain/entities';
import { GetActivitiesByCategoryIdUseCase, GetActivityByIdUseCase } from '../../domain/usecases';

/**
 * Hook para obtener actividades por categoría
 */
export const useActivitiesByCategory = (
  getActivitiesByCategoryIdUseCase: GetActivitiesByCategoryIdUseCase,
  categoryId: string | null
) => {
  const [activities, setActivities] = useState<Activity[]>([]);
  const [loading, setLoading] = useState<boolean>(false);
  const [error, setError] = useState<string | null>(null);

  const loadActivities = useCallback(async () => {
    if (!categoryId) return;
    try {
      setLoading(true);
      setError(null);
      const activitiesData = await getActivitiesByCategoryIdUseCase.execute(categoryId);
      setActivities(activitiesData);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Error al cargar actividades');
    } finally {
      setLoading(false);
    }
  }, [categoryId, getActivitiesByCategoryIdUseCase]);

  useEffect(() => {
    if (categoryId) {
      loadActivities();
    } else {
      setActivities([]);
    }
  }, [categoryId, loadActivities]);

  return {
    activities,
    loading,
    error,
    refresh: loadActivities,
  };
};

/**
 * Hook para obtener una actividad por ID
 */
export const useActivity = (getActivityByIdUseCase: GetActivityByIdUseCase, activityId: string | null) => {
  const [activity, setActivity] = useState<Activity | null>(null);
  const [loading, setLoading] = useState<boolean>(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (activityId) {
      loadActivity();
    } else {
      setActivity(null);
    }
  }, [activityId]);

  const loadActivity = async () => {
    if (!activityId) return;
    try {
      setLoading(true);
      setError(null);
      const activityData = await getActivityByIdUseCase.execute(activityId);
      setActivity(activityData);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Error al cargar la actividad');
    } finally {
      setLoading(false);
    }
  };

  return {
    activity,
    loading,
    error,
    refresh: loadActivity,
  };
};

