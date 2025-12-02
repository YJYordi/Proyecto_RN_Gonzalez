import * as Location from 'expo-location';
import { Platform, Alert, Linking } from 'react-native';

/**
 * Servicio para manejar permisos de ubicación y trabajo en segundo plano
 */
export class PermissionService {
  /**
   * Solicita permisos de ubicación (cuando la app está en uso)
   */
  static async requestLocationPermission(): Promise<boolean> {
    try {
      const { status } = await Location.requestForegroundPermissionsAsync();
      
      if (status !== 'granted') {
        Alert.alert(
          'Permiso de ubicación requerido',
          'Esta aplicación necesita acceso a tu ubicación para funcionar correctamente. Por favor, habilita el permiso en la configuración.',
          [
            { text: 'Cancelar', style: 'cancel' },
            {
              text: 'Abrir configuración',
              onPress: () => Linking.openSettings(),
            },
          ]
        );
        return false;
      }
      
      return true;
    } catch (error) {
      console.error('Error requesting location permission:', error);
      return false;
    }
  }

  /**
   * Solicita permisos de ubicación en segundo plano
   */
  static async requestBackgroundLocationPermission(): Promise<boolean> {
    try {
      // Primero verificar que tenemos permisos básicos
      const foregroundStatus = await Location.getForegroundPermissionsAsync();
      
      if (foregroundStatus.status !== 'granted') {
        const granted = await this.requestLocationPermission();
        if (!granted) {
          return false;
        }
      }

      // Solicitar permisos de segundo plano
      const { status } = await Location.requestBackgroundPermissionsAsync();
      
      if (status !== 'granted') {
        Alert.alert(
          'Permiso de ubicación en segundo plano requerido',
          Platform.OS === 'ios'
            ? 'Para usar esta aplicación en segundo plano, necesitas habilitar "Siempre" en la configuración de ubicación.'
            : 'Esta aplicación necesita acceso a tu ubicación en segundo plano. Por favor, habilita el permiso en la configuración.',
          [
            { text: 'Cancelar', style: 'cancel' },
            {
              text: 'Abrir configuración',
              onPress: () => Linking.openSettings(),
            },
          ]
        );
        return false;
      }
      
      return true;
    } catch (error) {
      console.error('Error requesting background location permission:', error);
      return false;
    }
  }

  /**
   * Verifica si los permisos de ubicación están otorgados
   */
  static async checkLocationPermission(): Promise<boolean> {
    try {
      const { status } = await Location.getForegroundPermissionsAsync();
      return status === 'granted';
    } catch (error) {
      console.error('Error checking location permission:', error);
      return false;
    }
  }

  /**
   * Verifica si los permisos de ubicación en segundo plano están otorgados
   */
  static async checkBackgroundLocationPermission(): Promise<boolean> {
    try {
      const { status } = await Location.getBackgroundPermissionsAsync();
      return status === 'granted';
    } catch (error) {
      console.error('Error checking background location permission:', error);
      return false;
    }
  }

  /**
   * Solicita todos los permisos necesarios (ubicación y segundo plano)
   */
  static async requestAllPermissions(): Promise<{
    location: boolean;
    backgroundLocation: boolean;
  }> {
    const location = await this.requestLocationPermission();
    const backgroundLocation = location
      ? await this.requestBackgroundLocationPermission()
      : false;

    return {
      location,
      backgroundLocation,
    };
  }

  /**
   * Verifica el estado de todos los permisos
   */
  static async checkAllPermissions(): Promise<{
    location: boolean;
    backgroundLocation: boolean;
  }> {
    const location = await this.checkLocationPermission();
    const backgroundLocation = await this.checkBackgroundLocationPermission();

    return {
      location,
      backgroundLocation,
    };
  }
}

