# Guía de Pruebas - Proyecto React Native

## 📋 Requisitos Previos

Antes de comenzar, asegúrate de tener instalado:

1. **Node.js** (versión 18 o superior)
   - Verifica con: `node --version`
   - Descarga desde: https://nodejs.org/

2. **npm** (viene con Node.js)
   - Verifica con: `npm --version`

3. **Expo CLI** (opcional, pero recomendado)
   - Instala con: `npm install -g expo-cli`

4. **Expo Go** en tu dispositivo móvil:
   - **iOS**: Descarga desde App Store
   - **Android**: Descarga desde Google Play Store

## 🚀 Pasos para Probar el Proyecto

### Paso 1: Instalar Dependencias

Abre una terminal en la raíz del proyecto y ejecuta:

```bash
npm install
```

Esto instalará todas las dependencias necesarias. Deberías ver algo como:
```
added 1234 packages in 2m
```

### Paso 2: Verificar la Configuración

Verifica que la configuración de la API esté correcta en:
- `src/infrastructure/config/appConfig.ts`

La URL base debería ser:
- API: `https://roble-api.openlab.uninorte.edu.co/database`
- Auth: `https://roble-api.openlab.uninorte.edu.co/auth`
- dbName: `proyectoflutter_c35bbd8fbe`

### Paso 3: Iniciar el Servidor de Desarrollo

Ejecuta uno de los siguientes comandos:

**Opción A: Servidor general (recomendado)**
```bash
npm start
```

**Opción B: Directamente en Android**
```bash
npm run android
```
*(Requiere Android Studio y emulador configurado)*

**Opción C: Directamente en iOS**
```bash
npm run ios
```
*(Requiere Xcode y simulador de iOS - solo macOS)*

**Opción D: En navegador web**
```bash
npm run web
```

### Paso 4: Conectar tu Dispositivo

Si usaste `npm start`, verás un código QR en la terminal:

1. **En Android:**
   - Abre la app **Expo Go**
   - Toca "Scan QR Code"
   - Escanea el código QR

2. **En iOS:**
   - Abre la app **Cámara** nativa
   - Apunta al código QR
   - Toca la notificación que aparece
   - Se abrirá en Expo Go automáticamente

### Paso 5: Probar la Autenticación

#### 5.1. Probar Registro (Signup)

1. La app debería abrir en la pantalla de **Login**
2. Toca "Regístrate" para ir a la pantalla de registro
3. Completa el formulario:
   - **Nombre completo**: Ej. "Juan Pérez"
   - **Correo electrónico**: Un email válido (ej. `test@uninorte.edu.co`)
   - **Contraseña**: Mínimo 6 caracteres
   - **Confirmar contraseña**: Debe coincidir
   - **Acepta los términos**: Marca la casilla
4. Toca "Crear Cuenta"
5. **Resultado esperado:**
   - Si es exitoso: Redirige a la pantalla Home
   - Si hay error: Muestra un Alert con el mensaje de error

#### 5.2. Probar Login

1. Si ya te registraste, cierra sesión desde el Perfil
2. En la pantalla de Login, ingresa:
   - **Correo**: El email que usaste en el registro
   - **Contraseña**: La contraseña que usaste
3. Toca "Iniciar Sesión"
4. **Resultado esperado:**
   - Si es exitoso: Redirige a la pantalla Home
   - Si hay error: Muestra un Alert con el mensaje de error

#### 5.3. Verificar Persistencia de Sesión

1. Después de hacer login, cierra completamente la app
2. Vuelve a abrir la app
3. **Resultado esperado:**
   - Deberías estar automáticamente autenticado
   - Deberías ver la pantalla Home directamente (sin login)

### Paso 6: Probar Funcionalidades Principales

#### 6.1. Navegación

- **Home**: Debería mostrar la lista de cursos disponibles
- **Perfil**: Toca el ícono de perfil en la navbar
- **Mis Cursos**: Desde la navbar o desde el perfil
- **Crear Curso**: Desde la navbar

#### 6.2. Ver Detalles de un Curso

1. En Home, toca "Ver curso" en cualquier curso
2. Deberías ver:
   - Información del curso
   - Mini perfil del creador
   - Botón "Inscribirse" o "Ir al curso"

#### 6.3. Cerrar Sesión

1. Ve a **Perfil** (desde la navbar)
2. Toca "Cerrar sesión"
3. Confirma en el Alert
4. **Resultado esperado:**
   - Deberías ser redirigido a la pantalla de Login
   - Los tokens deberían estar limpiados

## 🐛 Solución de Problemas

### Error: "Cannot find module"
```bash
# Limpia node_modules y reinstala
rm -rf node_modules
npm install
```

### Error: "Network request failed"
- Verifica tu conexión a internet
- Verifica que la API de ROBLE esté accesible
- Revisa la consola para ver el error específico

### Error: "401 Unauthorized"
- El token puede haber expirado
- Intenta hacer logout y login nuevamente
- El interceptor debería refrescar automáticamente, pero si falla, haz login manual

### La app no se conecta
- Asegúrate de que tu dispositivo y computadora estén en la misma red WiFi
- Si usas Android, verifica que el puerto 8081 no esté bloqueado por el firewall

### Error de TypeScript
```bash
# Verifica que TypeScript esté instalado
npm install -D typescript @types/react @types/react-native
```

## 📱 Comandos Útiles

```bash
# Limpiar caché de Expo
npx expo start -c

# Ver logs en tiempo real
npx expo start --tunnel

# Reiniciar Metro bundler
# Presiona 'r' en la terminal donde corre expo start
```

## 🔍 Verificar que Todo Funciona

### Checklist de Pruebas:

- [ ] La app inicia sin errores
- [ ] Puedo ver la pantalla de Login
- [ ] Puedo registrarme exitosamente
- [ ] Puedo hacer login exitosamente
- [ ] La sesión persiste al cerrar y abrir la app
- [ ] Puedo ver la lista de cursos en Home
- [ ] Puedo ver detalles de un curso
- [ ] Puedo cerrar sesión correctamente
- [ ] El refresh token funciona (espera ~15 min o fuerza expiración)

## 📝 Notas Importantes

1. **Primera vez**: La primera vez que ejecutas `npm start`, puede tardar más en compilar
2. **Hot Reload**: Los cambios en el código se reflejan automáticamente (Hot Reload)
3. **Logs**: Revisa la terminal donde corre `expo start` para ver logs y errores
4. **Consola**: En Expo Go, agita el dispositivo para abrir el menú de desarrollador

## 🎯 Próximos Pasos

Una vez que verifiques que la autenticación funciona:

1. Prueba crear un curso
2. Prueba inscribirte en un curso
3. Prueba las funcionalidades de profesor (si eres creador de un curso)
4. Prueba las funcionalidades de estudiante (si estás inscrito)

---

**¿Problemas?** Revisa los logs en la terminal o en la consola de Expo Go (menú de desarrollador).

