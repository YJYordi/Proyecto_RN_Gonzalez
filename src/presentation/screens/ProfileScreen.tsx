import React, { useEffect, useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  Switch,
  Alert,
  ActivityIndicator,
} from 'react-native';
import { useNavigation } from '@react-navigation/native';
import { NativeStackNavigationProp } from '@react-navigation/native-stack';
import { Navbar } from '../components/Navbar';
import { useTheme } from '../hooks/ThemeContext';
import { useAuth } from '../auth/AuthContext';
import { DIContainer } from '../../di/container';
import { useUser } from '../hooks';
import { RootStackParamList } from '../navigation/types';

type NavigationProp = NativeStackNavigationProp<RootStackParamList>;

export const ProfileScreen: React.FC = () => {
  const { colors, isDark, toggleTheme } = useTheme();
  const { logout, userId, user: authUser, isAuthenticated } = useAuth(); // Obtener userId y user del contexto
  const navigation = useNavigation<NavigationProp>();
  const container = DIContainer.getInstance();
  
  // Solo cargar usuario si está autenticado y tiene userId
  // userId del contexto es el auth_id del usuario logueado
  const { user: currentUser, loading: userLoading } = useUser(
    container.getUserByAuthIdUseCase,
    (isAuthenticated && userId) ? userId : null // Solo cargar si está autenticado
  );

  const formatDate = (dateString: string) => {
    const date = new Date(dateString);
    return date.toLocaleDateString('es-ES', {
      year: 'numeric',
      month: 'long',
      day: 'numeric',
    });
  };

  const handleLogout = async () => {
    Alert.alert(
      'Cerrar sesión',
      '¿Estás seguro de que deseas cerrar sesión?',
      [
        { text: 'Cancelar', style: 'cancel' },
        {
          text: 'Cerrar sesión',
          style: 'destructive',
          onPress: async () => {
            try {
              await logout();
              navigation.navigate('Login');
            } catch (error: any) {
              Alert.alert('Error', error.message || 'No se pudo cerrar sesión');
            }
          },
        },
      ]
    );
  };

  // Priorizar siempre el usuario de la API (currentUser)
  // authUser es solo un fallback temporal mientras se carga desde la API
  const displayUser = currentUser || authUser;
  
  // Siempre mostrar la pantalla, incluso si no hay usuario
  // Esto permite que el usuario pueda cerrar sesión

  return (
    <View style={[styles.container, { backgroundColor: colors.background }]}>
      <Navbar />

      <ScrollView style={styles.scrollView}>
        <View style={styles.content}>
          {/* Header with Back Button */}
          <View
            style={[
              styles.headerRow,
              { backgroundColor: colors.surface, borderColor: colors.border },
            ]}
          >
            <TouchableOpacity
              style={styles.backButton}
              onPress={() => navigation.navigate('Home')}
              activeOpacity={0.7}
            >
              <Text style={[styles.backText, { color: colors.primary }]}>← Volver</Text>
            </TouchableOpacity>
          </View>

          {/* Profile Header */}
          {displayUser ? (
            <View
              style={[
                styles.profileSection,
                { backgroundColor: colors.surface, borderColor: colors.border },
              ]}
            >
              <View style={styles.profileHeader}>
                <View style={[styles.avatar, { backgroundColor: colors.primary }]}>
                  <Text style={styles.avatarText}>
                    {displayUser.name?.charAt(0).toUpperCase() || 'U'}
                  </Text>
                </View>
                <View style={styles.profileInfo}>
                  <Text style={[styles.profileName, { color: colors.text }]}>
                    {displayUser.name || 'Usuario'}
                  </Text>
                  <Text style={[styles.profileEmail, { color: colors.textSecondary }]}>
                    {displayUser.email || 'Sin email'}
                  </Text>
                  {displayUser.created_at && (
                    <Text style={[styles.profileDate, { color: colors.textSecondary }]}>
                      Miembro desde {formatDate(displayUser.created_at instanceof Date ? displayUser.created_at : new Date(displayUser.created_at))}
                    </Text>
                  )}
                </View>
              </View>
            </View>
          ) : (
            <View
              style={[
                styles.profileSection,
                { backgroundColor: colors.surface, borderColor: colors.border },
              ]}
            >
              {userLoading ? (
                <View style={styles.loadingContainer}>
                  <ActivityIndicator size="large" color={colors.primary} />
                  <Text style={[styles.loadingText, { color: colors.textSecondary }]}>
                    Cargando perfil...
                  </Text>
                </View>
              ) : (
                <View>
                  <Text style={[styles.profileName, { color: colors.text }]}>
                    Información no disponible
                  </Text>
                  <Text style={[styles.profileEmail, { color: colors.textSecondary }]}>
                    {userId 
                      ? 'No se pudo cargar la información del usuario desde la base de datos.'
                      : 'No hay información de usuario disponible.'}
                  </Text>
                </View>
              )}
            </View>
          )}

          {/* Options Menu */}
          <View
            style={[
              styles.profileSection,
              { backgroundColor: colors.surface, borderColor: colors.border },
            ]}
          >
            <Text style={[styles.sectionTitle, { color: colors.text }]}>Opciones</Text>

            <TouchableOpacity
              style={styles.menuItem}
              onPress={() => navigation.navigate('EditProfile')}
              activeOpacity={0.7}
            >
              <View style={styles.menuIcon}>
                <Text style={styles.menuIconText}>⚙️</Text>
              </View>
              <View style={styles.menuContent}>
                <Text style={[styles.menuTitle, { color: colors.text }]}>Ajustes</Text>
                <Text style={[styles.menuSubtitle, { color: colors.textSecondary }]}>
                  Configuración de la cuenta
                </Text>
              </View>
              <Text style={styles.menuArrow}>›</Text>
            </TouchableOpacity>

            <TouchableOpacity
              style={styles.menuItem}
              onPress={() => navigation.navigate('MyCourses')}
              activeOpacity={0.7}
            >
              <View style={styles.menuIcon}>
                <Text style={styles.menuIconText}>📚</Text>
              </View>
              <View style={styles.menuContent}>
                <Text style={[styles.menuTitle, { color: colors.text }]}>Mis cursos</Text>
                <Text style={[styles.menuSubtitle, { color: colors.textSecondary }]}>
                  Ver todos mis cursos
                </Text>
              </View>
              <Text style={styles.menuArrow}>›</Text>
            </TouchableOpacity>

            <View style={styles.menuItem}>
              <View style={styles.menuIcon}>
                <Text style={styles.menuIconText}>{isDark ? '🌙' : '☀️'}</Text>
              </View>
              <View style={styles.menuContent}>
                <Text style={[styles.menuTitle, { color: colors.text }]}>Tema</Text>
                <Text style={[styles.menuSubtitle, { color: colors.textSecondary }]}>
                  {isDark ? 'Tema oscuro activo' : 'Tema claro activo'}
                </Text>
              </View>
              <Switch
                value={isDark}
                onValueChange={toggleTheme}
                trackColor={{ false: colors.border, true: colors.primary }}
                thumbColor="#FFFFFF"
              />
            </View>

            <TouchableOpacity
              style={[styles.menuItem, styles.menuItemDanger]}
              onPress={handleLogout}
              activeOpacity={0.7}
            >
              <View style={styles.menuIcon}>
                <Text style={styles.menuIconText}>🚪</Text>
              </View>
              <View style={styles.menuContent}>
                <Text style={[styles.menuTitle, { color: colors.error }]}>
                  Cerrar sesión
                </Text>
                <Text style={[styles.menuSubtitle, { color: colors.textSecondary }]}>
                  Salir de tu cuenta
                </Text>
              </View>
              <Text style={styles.menuArrow}>›</Text>
            </TouchableOpacity>
          </View>
        </View>
      </ScrollView>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  scrollView: {
    flex: 1,
  },
  content: {
    padding: 20,
  },
  headerRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    padding: 16,
    borderRadius: 12,
    borderWidth: 1,
    marginBottom: 20,
  },
  backButton: {
    flex: 1,
  },
  backText: {
    fontSize: 16,
    fontWeight: '500',
  },
  profileSection: {
    borderRadius: 16,
    padding: 24,
    marginBottom: 20,
    borderWidth: 1,
  },
  profileHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 16,
  },
  avatar: {
    width: 80,
    height: 80,
    borderRadius: 40,
    alignItems: 'center',
    justifyContent: 'center',
  },
  avatarText: {
    fontSize: 32,
    fontWeight: '700',
    color: '#FFFFFF',
  },
  profileInfo: {
    flex: 1,
  },
  profileName: {
    fontSize: 24,
    fontWeight: '700',
    marginBottom: 4,
  },
  profileEmail: {
    fontSize: 16,
    marginBottom: 4,
  },
  profileDate: {
    fontSize: 14,
  },
  sectionTitle: {
    fontSize: 20,
    fontWeight: '700',
    marginBottom: 16,
  },
  menuItem: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 16,
    borderBottomWidth: 1,
    borderBottomColor: '#F0F0F0',
  },
  menuItemDanger: {
    borderBottomWidth: 0,
  },
  menuIcon: {
    width: 40,
    height: 40,
    alignItems: 'center',
    justifyContent: 'center',
  },
  menuIconText: {
    fontSize: 24,
  },
  menuContent: {
    flex: 1,
    marginLeft: 12,
  },
  menuTitle: {
    fontSize: 16,
    fontWeight: '600',
    marginBottom: 4,
  },
  menuSubtitle: {
    fontSize: 14,
  },
  menuArrow: {
    fontSize: 24,
    color: '#999',
  },
  loadingContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    padding: 20,
  },
  loadingText: {
    marginTop: 12,
    fontSize: 14,
  },
  errorContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    padding: 20,
  },
  errorText: {
    fontSize: 16,
    textAlign: 'center',
  },
});

