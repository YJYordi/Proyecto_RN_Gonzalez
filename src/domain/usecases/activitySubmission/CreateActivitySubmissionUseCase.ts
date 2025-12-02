import { ActivitySubmission } from '../../entities';
import { IActivitySubmissionRepository } from '../../repositories';

/**
 * Caso de uso: Crear una entrega de actividad
 */
export class CreateActivitySubmissionUseCase {
  constructor(private activitySubmissionRepository: IActivitySubmissionRepository) {}

  async execute(
    submission: Omit<ActivitySubmission, '_id' | 'submitted_at'>
  ): Promise<ActivitySubmission> {
    // Validar que el tipo sea válido
    if (!['file', 'url', 'text'].includes(submission.type)) {
      throw new Error('Tipo de entrega inválido. Debe ser: file, url o text');
    }

    // Validar que el contenido no esté vacío
    if (!submission.content || submission.content.trim() === '') {
      throw new Error('El contenido de la entrega no puede estar vacío');
    }

    // Validar formato de URL si el tipo es 'url' o 'file'
    if ((submission.type === 'url' || submission.type === 'file') && submission.content) {
      try {
        new URL(submission.content);
      } catch {
        throw new Error('La URL proporcionada no es válida');
      }
    }

    return await this.activitySubmissionRepository.create(submission);
  }
}

