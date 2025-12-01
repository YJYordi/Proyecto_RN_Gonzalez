import React from 'react';
import { View, Text, TouchableOpacity, StyleSheet, Dimensions, Platform } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useNavigation } from '@react-navigation/native';
import { NativeStackNavigationProp } from '@react-navigation/native-stack';
import Svg, { Path, Polyline, Circle } from 'react-native-svg';
import { useTheme } from '../hooks/ThemeContext';
import { RootStackParamList } from '../navigation/types';

const { width: SCREEN_WIDTH } = Dimensions.get('window');
const IS_SMALL_SCREEN = SCREEN_WIDTH < 400;

type NavigationProp = NativeStackNavigationProp<RootStackParamList>;

interface NavbarProps {
  onHomePress?: () => void;
  onCreateCoursePress?: () => void;
  onMyCoursesPress?: () => void;
  onProfilePress?: () => void;
}

export const Navbar: React.FC<NavbarProps> = ({
  onHomePress,
  onCreateCoursePress,
  onMyCoursesPress,
  onProfilePress,
}) => {
  const { colors } = useTheme();
  const navigation = useNavigation<NavigationProp>();

  // Usar las props si están disponibles, sino usar navegación directa
  const handleHomePress = () => {
    if (onHomePress) {
      onHomePress();
    } else {
      navigation.navigate('Home');
    }
  };

  const handleCreateCoursePress = () => {
    if (onCreateCoursePress) {
      onCreateCoursePress();
    } else {
      navigation.navigate('CreateCourse');
    }
  };

  const handleMyCoursesPress = () => {
    if (onMyCoursesPress) {
      onMyCoursesPress();
    } else {
      navigation.navigate('MyCourses');
    }
  };

  const handleProfilePress = () => {
    if (onProfilePress) {
      onProfilePress();
    } else {
      navigation.navigate('Profile');
    }
  };

  return (
    <SafeAreaView 
      edges={['top']} 
      style={[styles.safeArea, { backgroundColor: colors.surface }]}
    >
      <View style={[styles.navbar, { backgroundColor: colors.surface, borderBottomColor: colors.border }]}>
        <View style={styles.navContainer}>
          <TouchableOpacity onPress={handleHomePress}>
            <Text style={[styles.logo, { color: colors.primary }]}>Coursy</Text>
          </TouchableOpacity>
          
          <View style={styles.navRight}>
            <NavLink
              icon="home"
              label="Home"
              onPress={handleHomePress}
            />
            <NavLink
              icon="add"
              label="Crear curso"
              onPress={handleCreateCoursePress}
            />
            <NavLink
              icon="book"
              label="Mis cursos"
              onPress={handleMyCoursesPress}
            />
            <NavLink
              icon="profile"
              label="Perfil"
              onPress={handleProfilePress}
              isProfile
            />
          </View>
        </View>
      </View>
    </SafeAreaView>
  );
};

interface NavLinkProps {
  icon: 'home' | 'add' | 'book' | 'profile';
  label: string;
  onPress?: () => void;
  isProfile?: boolean;
}

const NavLink: React.FC<NavLinkProps> = ({ icon, label, onPress, isProfile }) => {
  const { colors } = useTheme();
  
  const renderIcon = () => {
    const iconColor = colors.textSecondary;
    const iconSize = IS_SMALL_SCREEN ? 16 : 18;

    switch (icon) {
      case 'home':
        return (
          <Svg width={iconSize} height={iconSize} viewBox="0 0 24 24" fill="none" stroke={iconColor} strokeWidth="2.5">
            <Path d="M3 9l9-7 9 7v11a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z" />
            <Polyline points="9 22 9 12 15 12 15 22" />
          </Svg>
        );
      case 'add':
        return (
          <Svg width={iconSize} height={iconSize} viewBox="0 0 24 24" fill="none" stroke={iconColor} strokeWidth="2.5">
            <Path d="M12 5v14M5 12h14" />
          </Svg>
        );
      case 'book':
        return (
          <Svg width={iconSize} height={iconSize} viewBox="0 0 24 24" fill="none" stroke={iconColor} strokeWidth="2.5">
            <Path d="M2 3h6a4 4 0 0 1 4 4v14a3 3 0 0 0-3-3H2zM22 3h-6a4 4 0 0 0-4 4v14a3 3 0 0 1 3-3h7z" />
          </Svg>
        );
      case 'profile':
        return (
          <Svg width={iconSize} height={iconSize} viewBox="0 0 24 24" fill="none" stroke={iconColor} strokeWidth="2.5">
            <Path d="M20 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2" />
            <Circle cx="12" cy="7" r="4" />
          </Svg>
        );
      default:
        return null;
    }
  };

  // Textos cortos para pantallas pequeñas
  const getShortLabel = () => {
    if (IS_SMALL_SCREEN) {
      switch (label) {
        case 'Home':
          return 'Home';
        case 'Crear curso':
          return 'Crear';
        case 'Mis cursos':
          return 'Cursos';
        case 'Perfil':
          return 'Perfil';
        default:
          return label;
      }
    }
    return label;
  };

  return (
    <TouchableOpacity
      style={[
        styles.navLink,
        isProfile && {
          backgroundColor: colors.secondaryContainer,
          borderWidth: 1,
          borderColor: colors.primary + '33', // 33 = 20% opacity
        },
      ]}
      onPress={onPress}
      activeOpacity={0.7}
    >
      <View style={styles.iconContainer}>
        {renderIcon()}
      </View>
      <Text style={[styles.navText, { color: colors.textSecondary }]} numberOfLines={1}>
        {getShortLabel()}
      </Text>
    </TouchableOpacity>
  );
};

const styles = StyleSheet.create({
  safeArea: {
    zIndex: 1000,
  },
  navbar: {
    borderBottomWidth: 1,
    elevation: 4,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.08,
    shadowRadius: 20,
  },
  navContainer: {
    paddingVertical: IS_SMALL_SCREEN ? 14 : 18,
    paddingHorizontal: IS_SMALL_SCREEN ? 12 : 24,
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    width: '100%',
  },
  logo: {
    fontSize: IS_SMALL_SCREEN ? 24 : 28,
    fontWeight: '800',
    letterSpacing: -0.5,
    flexShrink: 0,
  },
  navRight: {
    flexDirection: 'row',
    alignItems: 'center',
    flexShrink: 1,
    flexWrap: 'wrap',
  },
  navLink: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: IS_SMALL_SCREEN ? 8 : 10,
    paddingHorizontal: IS_SMALL_SCREEN ? 8 : 16,
    borderRadius: 12,
    flexShrink: 0,
    marginLeft: IS_SMALL_SCREEN ? 4 : 8,
  },
  iconContainer: {
    marginRight: IS_SMALL_SCREEN ? 4 : 8,
  },
  navText: {
    fontSize: IS_SMALL_SCREEN ? 12 : 15,
    fontWeight: '600',
    flexShrink: 0,
  },
});

