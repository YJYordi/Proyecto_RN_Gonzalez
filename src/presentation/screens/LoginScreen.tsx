import React, { useState } from 'react';
import {
  View,
  Text,
  TextInput,
  StyleSheet,
  ScrollView,
  KeyboardAvoidingView,
  Platform,
  Alert,
  ActivityIndicator,
} from 'react-native';
import { useNavigation } from '@react-navigation/native';
import { Button } from '../components/Button';
import { useTheme } from '../hooks/ThemeContext';
import { useAuth } from '../auth/AuthContext';
import { getAuthErrorMessage, getAuthErrorTitle } from '../utils/authErrorHandler';

interface LoginScreenProps {
  onLoginSuccess?: () => void;
  onSignupPress?: () => void;
}

export const LoginScreen: React.FC<LoginScreenProps> = ({
  onLoginSuccess,
  onSignupPress,
}) => {
  const { colors } = useTheme();
  const { login } = useAuth();
  const navigation = useNavigation();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [remember, setRemember] = useState(false);
  const [loading, setLoading] = useState(false);

  const handleLogin = async () => {
    if (!email.trim() || !password.trim()) {
      Alert.alert('Error', 'Por favor completa todos los campos');
      return;
    }

    setLoading(true);
    try {
      await login(email.trim(), password);
      if (onLoginSuccess) {
        onLoginSuccess();
      } else {
        navigation.navigate('Home' as never);
      }
    } catch (error: any) {
      const errorTitle = getAuthErrorTitle(error, 'login');
      const errorMessage = getAuthErrorMessage(error);
      Alert.alert(errorTitle, errorMessage);
    } finally {
      setLoading(false);
    }
  };

  return (
    <KeyboardAvoidingView
      style={[styles.container, { backgroundColor: colors.primary }]}
      behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
    >
      <ScrollView
        contentContainerStyle={styles.scrollContent}
        keyboardShouldPersistTaps="handled"
      >
                    <View style={[styles.authCard, { backgroundColor: colors.surface, shadowColor: colors.text }]}>
          <View style={styles.authHeader}>
            <Text style={[styles.title, { color: colors.text }]}>Bienvenido</Text>
            <Text style={[styles.subtitle, { color: colors.textSecondary }]}>
              Inicia sesión en tu cuenta
            </Text>
          </View>

          <View style={styles.form}>
            <View style={styles.formGroup}>
              <Text style={[styles.label, { color: colors.text }]}>
                Correo electrónico
              </Text>
              <TextInput
                style={[
                  styles.input,
                  {
                    backgroundColor: colors.inputBackground,
                    borderColor: colors.inputBorder,
                    color: colors.text,
                  },
                ]}
                placeholder="tu@email.com"
                placeholderTextColor={colors.textSecondary}
                value={email}
                onChangeText={setEmail}
                keyboardType="email-address"
                autoCapitalize="none"
                autoCorrect={false}
              />
            </View>

            <View style={styles.formGroup}>
              <Text style={[styles.label, { color: colors.text }]}>Contraseña</Text>
              <TextInput
                style={[
                  styles.input,
                  {
                    backgroundColor: colors.inputBackground,
                    borderColor: colors.inputBorder,
                    color: colors.text,
                  },
                ]}
                placeholder="••••••••"
                placeholderTextColor={colors.textSecondary}
                value={password}
                onChangeText={setPassword}
                secureTextEntry
                autoCapitalize="none"
                autoCorrect={false}
              />
            </View>

            <View style={styles.formOptions}>
              <View style={styles.checkboxContainer}>
                <Text
                  style={[styles.checkboxLabel, { color: colors.text }]}
                  onPress={() => setRemember(!remember)}
                >
                  {remember ? '☑️' : '☐'} Recordarme
                </Text>
              </View>
              <Text
                style={[styles.forgotLink, { color: colors.primary }]}
                onPress={() => {}}
              >
                ¿Olvidaste tu contraseña?
              </Text>
            </View>

            <Button
              title={loading ? 'Iniciando sesión...' : 'Iniciar Sesión'}
              onPress={handleLogin}
              variant="primary"
              disabled={loading}
            />
            {loading && (
              <ActivityIndicator
                size="small"
                color={colors.primary}
                style={{ marginTop: 10 }}
              />
            )}
          </View>

                        <View style={[styles.authFooter, { borderTopColor: colors.border }]}>
                          <Text style={[styles.footerText, { color: colors.textSecondary }]}>
                            ¿No tienes una cuenta?{' '}
                            <Text
                              style={[styles.footerLink, { color: colors.primary }]}
                              onPress={() => {
                                if (onSignupPress) {
                                  onSignupPress();
                                } else {
                                  navigation.navigate('Signup' as never);
                                }
                              }}
                            >
                              Regístrate
                            </Text>
                          </Text>
                        </View>
        </View>
      </ScrollView>
    </KeyboardAvoidingView>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  scrollContent: {
    flexGrow: 1,
    justifyContent: 'center',
    padding: 20,
  },
  authCard: {
    borderRadius: 20,
    padding: 32,
    maxWidth: 420,
    width: '100%',
    alignSelf: 'center',
    shadowOffset: { width: 0, height: 20 },
    shadowOpacity: 0.3,
    shadowRadius: 60,
    elevation: 10,
  },
  authHeader: {
    alignItems: 'center',
    marginBottom: 32,
  },
  title: {
    fontSize: 28,
    fontWeight: '700',
    marginBottom: 8,
  },
  subtitle: {
    fontSize: 14,
  },
  form: {
    marginBottom: 24,
  },
  formGroup: {
    marginBottom: 20, // Igual al Front_Mock
  },
  label: {
    fontSize: 14,
    fontWeight: '600',
    marginBottom: 8,
  },
  input: {
    borderWidth: 2,
    borderRadius: 12,
    paddingHorizontal: 16,
    paddingVertical: 14,
    fontSize: 16,
  },
  formOptions: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 24,
    flexWrap: 'wrap',
    gap: 12,
  },
  checkboxContainer: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  checkboxLabel: {
    fontSize: 14,
  },
  forgotLink: {
    fontSize: 14,
    fontWeight: '500',
  },
  authFooter: {
    alignItems: 'center',
    marginTop: 24,
    paddingTop: 24,
    borderTopWidth: 1,
  },
  footerText: {
    fontSize: 14,
  },
  footerLink: {
    fontWeight: '600',
  },
});

