import { ActivitySubmission } from '../../entities';
import { IActivitySubmissionRepository } from '../../repositories';

/**
 * Caso de uso: Actualizar una entrega de actividad
 */
export class UpdateActivitySubmissionUseCase {
  constructor(private activitySubmissionRepository: IActivitySubmissionRepository) {}

  async execute(
    id: string,
    submission: Partial<ActivitySubmission>
  ): Promise<ActivitySubmission> {
    // Validar tipo si se está actualizando
    if (submission.type && !['file', 'url', 'text'].includes(submission.type)) {
      throw new Error('Tipo de entrega inválido. Debe ser: file, url o text');
    }

    // Validar contenido si se está actualizando
    if (submission.content !== undefined && submission.content.trim() === '') {
      throw new Error('El contenido de la entrega no puede estar vacío');
    }

    // Validar formato de URL si el tipo es 'url' o 'file' y se está actualizando el contenido
    if (
      (submission.type === 'url' || submission.type === 'file') &&
      submission.content
    ) {
      try {
        new URL(submission.content);
      } catch {
        throw new Error('La URL proporcionada no es válida');
      }
    }

    return await this.activitySubmissionRepository.update(id, submission);
  }
}

