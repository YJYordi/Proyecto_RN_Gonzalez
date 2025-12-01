import AsyncStorage from '@react-native-async-storage/async-storage';

/**
 * Servicio de almacenamiento local
 * Abstrae el uso de AsyncStorage
 */
export class StorageService {
  /**
   * Guarda un valor en el almacenamiento
   */
  async setItem(key: string, value: string): Promise<void> {
    try {
      await AsyncStorage.setItem(key, value);
    } catch (error) {
      throw new Error(`Error al guardar ${key}: ${error}`);
    }
  }

  /**
   * Obtiene un valor del almacenamiento
   */
  async getItem(key: string): Promise<string | null> {
    try {
      return await AsyncStorage.getItem(key);
    } catch (error) {
      throw new Error(`Error al obtener ${key}: ${error}`);
    }
  }

  /**
   * Elimina un valor del almacenamiento
   */
  async removeItem(key: string): Promise<void> {
    try {
      await AsyncStorage.removeItem(key);
    } catch (error) {
      throw new Error(`Error al eliminar ${key}: ${error}`);
    }
  }

  /**
   * Limpia todo el almacenamiento
   */
  async clear(): Promise<void> {
    try {
      await AsyncStorage.clear();
    } catch (error) {
      throw new Error(`Error al limpiar el almacenamiento: ${error}`);
    }
  }
}

