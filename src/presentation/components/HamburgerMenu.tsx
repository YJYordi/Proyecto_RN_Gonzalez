import React from 'react';
import {
  View,
  Text,
  TouchableOpacity,
  StyleSheet,
  Modal,
  Animated,
} from 'react-native';
import { useTheme } from '../hooks/ThemeContext';

interface HamburgerMenuProps {
  visible: boolean;
  onClose: () => void;
  onContentPress?: () => void;
  onActivitiesPress?: () => void;
  onGroupsPress?: () => void;
  onCategoriesPress?: () => void;
  onGradesPress?: () => void;
  onStudentsPress?: () => void;
  onClassmatesPress?: () => void;
  isTeacher?: boolean; // true para profesor, false para estudiante
}

export const HamburgerMenu: React.FC<HamburgerMenuProps> = ({
  visible,
  onClose,
  onContentPress,
  onActivitiesPress,
  onGroupsPress,
  onCategoriesPress,
  onGradesPress,
  onStudentsPress,
  onClassmatesPress,
  isTeacher = true, // Por defecto es profesor
}) => {
  const { colors } = useTheme();

  const baseMenuItems = [
    {
      icon: '📚',
      label: 'Contenido',
      onPress: onContentPress,
    },
    {
      icon: '📝',
      label: 'Actividades',
      onPress: onActivitiesPress,
    },
    {
      icon: '👥',
      label: 'Grupos',
      onPress: onGroupsPress,
    },
  ];

  // Agregar categorías solo para profesores
  const teacherMenuItems = isTeacher
    ? [
        ...baseMenuItems,
        {
          icon: '📁',
          label: 'Categorías',
          onPress: onCategoriesPress,
        },
      ]
    : baseMenuItems;

  // Agregar opción según el rol
  const roleMenuItem = isTeacher
    ? {
        icon: '👨‍🎓',
        label: 'Estudiantes',
        onPress: onStudentsPress,
      }
    : {
        icon: '👫',
        label: 'Compañeros',
        onPress: onClassmatesPress,
      };

  const menuItems = [
    ...teacherMenuItems,
    roleMenuItem,
    {
      icon: '📊',
      label: 'Calificaciones',
      onPress: onGradesPress,
    },
  ];

  return (
    <Modal
      visible={visible}
      transparent
      animationType="slide"
      onRequestClose={onClose}
    >
      <View style={styles.modalContainer}>
        <TouchableOpacity
          style={styles.overlay}
          activeOpacity={1}
          onPress={onClose}
        />
        <View
          style={[
            styles.menuContainer,
            { backgroundColor: colors.surface, borderColor: colors.border },
          ]}
        >
          <View
            style={[
              styles.menuHeader,
              { borderBottomColor: colors.border },
            ]}
          >
            <Text style={[styles.menuTitle, { color: colors.text }]}>
              Menú del curso
            </Text>
            <TouchableOpacity onPress={onClose} activeOpacity={0.7}>
              <Text style={styles.closeIcon}>✕</Text>
            </TouchableOpacity>
          </View>

          <View style={styles.menuItems}>
            {menuItems.map((item, index) => (
              <TouchableOpacity
                key={index}
                style={[
                  styles.menuItem,
                  { borderBottomColor: colors.border },
                ]}
                onPress={() => {
                  item.onPress?.();
                  onClose();
                }}
                activeOpacity={0.7}
              >
                <Text style={styles.menuIcon}>{item.icon}</Text>
                <Text style={[styles.menuLabel, { color: colors.text }]}>
                  {item.label}
                </Text>
                <Text style={[styles.menuArrow, { color: colors.textSecondary }]}>
                  ›
                </Text>
              </TouchableOpacity>
            ))}
          </View>
        </View>
      </View>
    </Modal>
  );
};

const styles = StyleSheet.create({
  modalContainer: {
    flex: 1,
    justifyContent: 'flex-end',
  },
  overlay: {
    flex: 1,
    backgroundColor: 'rgba(0, 0, 0, 0.5)',
  },
  menuContainer: {
    borderTopLeftRadius: 20,
    borderTopRightRadius: 20,
    borderTopWidth: 1,
    maxHeight: '70%',
  },
  menuHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    padding: 20,
    borderBottomWidth: 1,
  },
  menuTitle: {
    fontSize: 20,
    fontWeight: '700',
  },
  closeIcon: {
    fontSize: 24,
    color: '#999',
  },
  menuItems: {
    paddingVertical: 8,
  },
  menuItem: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: 20,
    borderBottomWidth: 1,
  },
  menuIcon: {
    fontSize: 24,
    marginRight: 16,
  },
  menuLabel: {
    flex: 1,
    fontSize: 16,
    fontWeight: '500',
  },
  menuArrow: {
    fontSize: 24,
  },
});

