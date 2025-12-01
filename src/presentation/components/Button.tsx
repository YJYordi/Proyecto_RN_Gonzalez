import React from 'react';
import { TouchableOpacity, Text, StyleSheet, ActivityIndicator, ViewStyle, TextStyle } from 'react-native';
import { useTheme } from '../hooks/ThemeContext';

interface ButtonProps {
  title: string;
  onPress: () => void;
  variant?: 'primary' | 'secondary' | 'danger' | 'success';
  disabled?: boolean;
  loading?: boolean;
  style?: ViewStyle;
  textStyle?: TextStyle;
}

export const Button: React.FC<ButtonProps> = ({
  title,
  onPress,
  variant = 'primary',
  disabled = false,
  loading = false,
  style,
  textStyle,
}) => {
  const { colors } = useTheme();

  const getButtonStyle = () => {
    if (disabled || loading) {
      return { 
        backgroundColor: colors.border, 
        opacity: 0.6,
        shadowOpacity: 0,
        elevation: 0,
      };
    }

    switch (variant) {
      case 'primary':
        return { 
          backgroundColor: colors.primary,
          shadowColor: '#4A90E2',
          shadowOffset: { width: 0, height: 4 },
          shadowOpacity: 0.4,
          shadowRadius: 15,
          elevation: 8,
        };
      case 'secondary':
        return { 
          backgroundColor: colors.inputBackground, 
          borderWidth: 1, 
          borderColor: colors.border,
          shadowOpacity: 0,
          elevation: 0,
        };
      case 'danger':
        return { 
          backgroundColor: colors.error,
          shadowColor: colors.error,
          shadowOffset: { width: 0, height: 4 },
          shadowOpacity: 0.3,
          shadowRadius: 8,
          elevation: 6,
        };
      case 'success':
        return { 
          backgroundColor: colors.success,
          shadowColor: colors.success,
          shadowOffset: { width: 0, height: 4 },
          shadowOpacity: 0.3,
          shadowRadius: 8,
          elevation: 6,
        };
      default:
        return { 
          backgroundColor: colors.primary,
          shadowColor: '#4A90E2',
          shadowOffset: { width: 0, height: 4 },
          shadowOpacity: 0.4,
          shadowRadius: 15,
          elevation: 8,
        };
    }
  };

  const getTextStyle = () => {
    if (variant === 'secondary') {
      return { color: colors.text };
    }
    return { color: colors.onPrimary };
  };

  return (
    <TouchableOpacity
      style={[styles.button, getButtonStyle(), style]}
      onPress={onPress}
      disabled={disabled || loading}
      activeOpacity={0.7}
    >
      {loading ? (
        <ActivityIndicator color={variant === 'secondary' ? colors.text : colors.onPrimary} />
      ) : (
        <Text style={[styles.buttonText, getTextStyle(), textStyle]}>{title}</Text>
      )}
    </TouchableOpacity>
  );
};

const styles = StyleSheet.create({
  button: {
    paddingVertical: 14,
    paddingHorizontal: 28,
    borderRadius: 12,
    alignItems: 'center',
    justifyContent: 'center',
    minHeight: 48,
  },
  buttonText: {
    fontSize: 16,
    fontWeight: '600',
  },
});

