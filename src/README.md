# Arquitectura Limpia - Proyecto React Native

Esta es la estructura de arquitectura limpia (Clean Architecture) para el proyecto React Native.

## Estructura de Directorios

```
src/
├── domain/              # Capa de Dominio (Lógica de negocio)
│   ├── entities/        # Entidades del dominio
│   ├── repositories/    # Interfaces de repositorios
│   └── usecases/        # Casos de uso
│
├── data/                # Capa de Datos
│   ├── models/          # Modelos de datos (transformaciones)
│   ├── repositories/    # Implementaciones de repositorios
│   └── datasources/     # Fuentes de datos (API, BD local, etc.)
│
├── presentation/        # Capa de Presentación
│   ├── screens/         # Pantallas de la aplicación
│   ├── components/      # Componentes reutilizables
│   └── hooks/           # Hooks personalizados
│
├── infrastructure/      # Capa de Infraestructura
│   ├── api/             # Cliente HTTP, configuración de API
│   ├── config/          # Configuración de la aplicación
│   └── storage/         # Servicios de almacenamiento
│
└── di/                  # Inyección de Dependencias
    └── container.ts     # Contenedor de dependencias
```

## Principios de Arquitectura Limpia

### 1. **Domain (Dominio)**
- Contiene la lógica de negocio pura
- No depende de ninguna otra capa
- Incluye:
  - **Entities**: Entidades del dominio (User, Course, Category, etc.)
  - **Repositories**: Interfaces que definen contratos para acceso a datos
  - **Use Cases**: Casos de uso que implementan la lógica de negocio

### 2. **Data (Datos)**
- Implementa las interfaces definidas en Domain
- Se encarga de obtener y transformar datos
- Incluye:
  - **Models**: Modelos que transforman datos de la API a entidades
  - **Repositories**: Implementaciones concretas de los repositorios
  - **DataSources**: Fuentes de datos (API REST, base de datos local, etc.)

### 3. **Presentation (Presentación)**
- Capa de UI y lógica de presentación
- Depende de Domain (usa casos de uso)
- Incluye:
  - **Screens**: Pantallas de la aplicación
  - **Components**: Componentes reutilizables de React Native
  - **Hooks**: Hooks personalizados para gestionar estado y lógica

### 4. **Infrastructure (Infraestructura)**
- Servicios técnicos y configuración
- Incluye:
  - **API**: Cliente HTTP para comunicación con servicios externos
  - **Config**: Configuración de la aplicación
  - **Storage**: Servicios de almacenamiento local

## Flujo de Datos

```
Presentation (Screens/Components)
    ↓ (usa)
Domain (Use Cases)
    ↓ (usa)
Domain (Repository Interfaces)
    ↓ (implementado por)
Data (Repository Implementations)
    ↓ (usa)
Data (Data Sources)
    ↓ (comunica con)
Infrastructure (API Client)
```

## Ejemplo de Uso

```typescript
// En una pantalla o componente
import { DIContainer } from '../di/container';
import { useCourses } from '../presentation/hooks/useCourses';

const container = DIContainer.getInstance();
const { courses, loading, error } = useCourses(container.getAllCoursesUseCase);
```

## Entidades del Dominio

Basadas en las tablas de Roble:

- **User**: Usuario del sistema
- **Course**: Curso
- **Category**: Categoría dentro de un curso
- **CourseMembership**: Relación usuario-curso
- **Group**: Grupo dentro de una categoría
- **GroupMembership**: Relación usuario-grupo
- **Activity**: Actividad dentro de una categoría

## Próximos Pasos

1. Implementar los repositorios faltantes (User, Category, Activity, Group)
2. Crear más casos de uso según las necesidades
3. Implementar las pantallas y componentes de UI
4. Configurar el cliente API con la URL real
5. Agregar manejo de errores y validaciones
6. Implementar autenticación y autorización

