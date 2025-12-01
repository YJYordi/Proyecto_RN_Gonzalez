/**
 * Punto de entrada principal de la aplicación
 * Exporta las funcionalidades principales de cada capa
 */

// Domain
export * from './domain/entities';
export * from './domain/repositories';
export * from './domain/usecases';

// Data
export * from './data/models';
export * from './data/repositories';
export * from './data/datasources/ICourseDataSource';
export * from './data/datasources/CourseApiDataSource';

// Presentation
export * from './presentation/screens';
export * from './presentation/components';
export * from './presentation/hooks';

// Infrastructure
export * from './infrastructure';

// DI Container
export * from './di/container';

