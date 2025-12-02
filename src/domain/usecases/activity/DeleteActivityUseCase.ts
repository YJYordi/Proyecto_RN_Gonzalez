import { IActivityRepository, IActivitySubmissionRepository } from '../../repositories';

/**
 * Caso de uso: Eliminar una actividad
 * Elimina en cascada:
 * - Todas las entregas de actividades relacionadas (activity_submissions con activity_id)
 * 
 * NOTA: Las actividades están asociadas a categorías (category_id), no a grupos.
 * Al eliminar una actividad, solo se eliminan sus entregas, la categoría permanece.
 */
export class DeleteActivityUseCase {
  constructor(
    private activityRepository: IActivityRepository,
    private activitySubmissionRepository: IActivitySubmissionRepository
  ) {}

  async execute(id: string): Promise<boolean> {
    try {
      // 1. Obtener todas las entregas de la actividad
      const submissions = await this.activitySubmissionRepository.getByActivityId(id);
      
      // 2. Eliminar cada entrega
      for (const submission of submissions) {
        await this.activitySubmissionRepository.delete(submission._id);
      }

      // 3. Finalmente, eliminar la actividad
      return await this.activityRepository.delete(id);
    } catch (error) {
      console.error('Error deleting activity in cascade:', error);
      throw error;
    }
  }
}

