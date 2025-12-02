import { IActivitySubmissionRepository } from '../../repositories';

/**
 * Caso de uso: Eliminar una entrega de actividad
 * 
 * Elimina únicamente la entrega de actividad especificada.
 * No hay datos relacionados que eliminar en cascada, ya que:
 * - La entrega pertenece a una actividad (activity_id) que permanece
 * - La entrega pertenece a un usuario (user_id) que permanece
 * - La entrega puede pertenecer a un grupo (group_id opcional) que permanece
 */
export class DeleteActivitySubmissionUseCase {
  constructor(private activitySubmissionRepository: IActivitySubmissionRepository) {}

  async execute(id: string): Promise<boolean> {
    return await this.activitySubmissionRepository.delete(id);
  }
}

