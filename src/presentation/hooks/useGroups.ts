import { useState, useEffect, useCallback } from 'react';
import { Group } from '../../domain/entities';
import { GetGroupsByCategoryIdUseCase, GetGroupByIdUseCase } from '../../domain/usecases';

/**
 * Hook para obtener grupos por categoría
 */
export const useGroupsByCategory = (
  getGroupsByCategoryIdUseCase: GetGroupsByCategoryIdUseCase,
  categoryId: string | null
) => {
  const [groups, setGroups] = useState<Group[]>([]);
  const [loading, setLoading] = useState<boolean>(false);
  const [error, setError] = useState<string | null>(null);

  const loadGroups = useCallback(async () => {
    if (!categoryId) return;
    try {
      setLoading(true);
      setError(null);
      const groupsData = await getGroupsByCategoryIdUseCase.execute(categoryId);
      setGroups(groupsData);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Error al cargar grupos');
    } finally {
      setLoading(false);
    }
  }, [categoryId, getGroupsByCategoryIdUseCase]);

  useEffect(() => {
    if (categoryId) {
      loadGroups();
    } else {
      setGroups([]);
    }
  }, [categoryId, loadGroups]);

  return {
    groups,
    loading,
    error,
    refresh: loadGroups,
  };
};

/**
 * Hook para obtener un grupo por ID
 */
export const useGroup = (getGroupByIdUseCase: GetGroupByIdUseCase, groupId: string | null) => {
  const [group, setGroup] = useState<Group | null>(null);
  const [loading, setLoading] = useState<boolean>(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (groupId) {
      loadGroup();
    } else {
      setGroup(null);
    }
  }, [groupId]);

  const loadGroup = async () => {
    if (!groupId) return;
    try {
      setLoading(true);
      setError(null);
      const groupData = await getGroupByIdUseCase.execute(groupId);
      setGroup(groupData);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Error al cargar el grupo');
    } finally {
      setLoading(false);
    }
  };

  return {
    group,
    loading,
    error,
    refresh: loadGroup,
  };
};

