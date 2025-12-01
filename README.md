# Proyecto React Native - Expo Go SDK 54

Proyecto de aplicación móvil desarrollado con React Native y Expo Go SDK 54, utilizando arquitectura limpia.

## Requisitos Previos

- Node.js (versión 18 o superior)
- npm o yarn
- Expo Go instalado en tu dispositivo móvil (iOS o Android)
- Cuenta de Expo (opcional, para desarrollo)

## Instalación

1. Instala las dependencias:
```bash
npm install
```

o

```bash
yarn install
```

2. Las dependencias de React Navigation ya están incluidas. Si necesitas reinstalarlas:
```bash
npx expo install react-native-screens react-native-safe-area-context
```

## Ejecutar el Proyecto

1. Inicia el servidor de desarrollo:
```bash
npm start
```

o

```bash
yarn start
```

2. Escanea el código QR con:
   - **iOS**: Cámara nativa o Expo Go
   - **Android**: Expo Go app

## Scripts Disponibles

- `npm start` - Inicia el servidor de desarrollo de Expo
- `npm run android` - Inicia en Android
- `npm run ios` - Inicia en iOS
- `npm run web` - Inicia en navegador web

## Estructura del Proyecto

```
src/
├── domain/          # Capa de dominio (entidades, repositorios, casos de uso)
├── data/            # Capa de datos (modelos, repositorios, data sources)
├── presentation/    # Capa de presentación (pantallas, componentes, hooks)
├── infrastructure/  # Infraestructura (API, configuración, almacenamiento)
└── di/              # Inyección de dependencias
```

## Configuración

La configuración de la API y autenticación se encuentra en:
- `src/infrastructure/config/appConfig.ts`

## Tecnologías

- React Native
- Expo SDK 54
- TypeScript
- Arquitectura Limpia (Clean Architecture)

## Notas

- Este proyecto está configurado para usar Expo Go SDK 54
- Asegúrate de tener Expo Go instalado en tu dispositivo para probar la aplicación

