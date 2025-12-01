# Guía para Generar APK

## 📋 Requisitos Previos

1. **Node.js** instalado (versión 18 o superior)
2. **Expo CLI** instalado globalmente:
   ```bash
   npm install -g expo-cli
   ```

## 🔧 Paso 1: Instalar Dependencias

Primero, asegúrate de tener todas las dependencias instaladas con las versiones correctas:

```bash
# Eliminar node_modules y package-lock.json si existen
rm -rf node_modules package-lock.json

# Instalar dependencias
npm install
```

## 📱 Opción 1: Generar APK con EAS Build (Recomendado)

EAS Build es el servicio de construcción en la nube de Expo. Es la forma más fácil y confiable.

### 1.1. Instalar EAS CLI

```bash
npm install -g eas-cli
```

### 1.2. Iniciar sesión en Expo

```bash
eas login
```

Si no tienes cuenta, créala en: https://expo.dev/signup

### 1.3. Configurar el proyecto

```bash
eas build:configure
```

### 1.4. Generar APK de desarrollo/preview

```bash
# Para un APK de preview (para probar)
eas build --platform android --profile preview

# O para producción
eas build --platform android --profile production
```

El APK se generará en la nube y recibirás un enlace para descargarlo.

## 🏗️ Opción 2: Generar APK Localmente

Esta opción requiere tener Android Studio instalado y configurado.

### 2.1. Instalar Android Studio

1. Descarga Android Studio desde: https://developer.android.com/studio
2. Instala Android SDK, Android SDK Platform-Tools, y Android SDK Build-Tools
3. Configura las variables de entorno:
   - `ANDROID_HOME`: Ruta al SDK de Android
   - Agrega `$ANDROID_HOME/platform-tools` y `$ANDROID_HOME/tools` al PATH

### 2.2. Generar el APK localmente

```bash
# Generar APK de desarrollo
npx expo run:android --variant release

# O usar el script del package.json
npm run build:android:local
```

El APK se generará en: `android/app/build/outputs/apk/release/app-release.apk`

## 📦 Opción 3: Usar Expo Development Build (Para desarrollo)

Si solo quieres probar la app en tu dispositivo:

```bash
# Iniciar el servidor de desarrollo
npm start

# En otra terminal, construir e instalar en dispositivo conectado
npx expo run:android
```

## ✅ Verificar que todo funciona

Antes de generar el APK, asegúrate de que la app funciona correctamente:

```bash
# Iniciar en modo desarrollo
npm start

# Probar en emulador o dispositivo físico
npm run android
```

## 🐛 Solución de Problemas

### Error: "Cannot call a class as a function"
- Asegúrate de que las versiones en `package.json` sean:
  - `react: 18.3.1`
  - `react-native: 0.76.5`
  - `@types/react: ~18.3.12`

### Error: "PlatformConstants could not be found"
- Limpia el caché de Metro:
  ```bash
  npx expo start -c
  ```

### Error al construir APK
- Verifica que Android Studio esté correctamente instalado
- Asegúrate de tener Java JDK 17 o superior instalado
- Revisa que las variables de entorno estén configuradas

## 📝 Notas Importantes

1. **Primera vez**: La primera construcción puede tardar varios minutos
2. **Tamaño del APK**: El APK puede ser grande (50-100MB) debido a todas las dependencias
3. **Firma**: Para distribuir en Google Play, necesitarás firmar el APK con una keystore
4. **Versiones**: Las versiones actuales están optimizadas para Expo SDK 54

## 🚀 Comandos Rápidos

```bash
# Instalar dependencias
npm install

# Limpiar y reinstalar
rm -rf node_modules && npm install

# Iniciar desarrollo
npm start

# Construir APK con EAS (recomendado)
eas build --platform android --profile preview

# Construir APK localmente
npm run build:android:local
```

