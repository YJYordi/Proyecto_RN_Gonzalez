import React from 'react';
import { createNativeStackNavigator } from '@react-navigation/native-stack';
import { useTheme } from '../hooks/ThemeContext';
import { useAuth } from '../auth/AuthContext';
import { RootStackParamList } from './types';

// Screens
import { LoginScreen } from '../screens/LoginScreen';
import { SignupScreen } from '../screens/SignupScreen';
import { HomeScreen } from '../screens/HomeScreen';
import { CourseDetailScreen } from '../screens/CourseDetailScreen';
import { ProfileScreen } from '../screens/ProfileScreen';
import { MyCoursesScreen } from '../screens/MyCoursesScreen';
import { CreateCourseScreen } from '../screens/CreateCourseScreen';
import { EditCourseScreen } from '../screens/EditCourseScreen';
import { CourseManagementScreen } from '../screens/CourseManagementScreen';
import { CourseContentScreen } from '../screens/CourseContentScreen';
import { TeacherActivitiesScreen } from '../screens/TeacherActivitiesScreen';
import { TeacherGroupsScreen } from '../screens/TeacherGroupsScreen';
import { TeacherContentScreen } from '../screens/TeacherContentScreen';
import { TeacherCategoriesScreen } from '../screens/TeacherCategoriesScreen';
import { CategoryDetailScreen } from '../screens/CategoryDetailScreen';
import { ViewGroupsScreen } from '../screens/ViewGroupsScreen';
import { CreateCategoryScreen } from '../screens/CreateCategoryScreen';
import { CreateActivityScreen } from '../screens/CreateActivityScreen';
import { EditActivityScreen } from '../screens/EditActivityScreen';
import { StudentActivitiesScreen } from '../screens/StudentActivitiesScreen';
import { StudentContentScreen } from '../screens/StudentContentScreen';
import { StudentGradesScreen } from '../screens/StudentGradesScreen';
import { StudentCategoriesScreen } from '../screens/StudentCategoriesScreen';
import { SubmitActivityScreen } from '../screens/SubmitActivityScreen';
import { ClassmatesScreen } from '../screens/ClassmatesScreen';
import { TeacherStudentsScreen } from '../screens/TeacherStudentsScreen';
import { EditProfileScreen } from '../screens/EditProfileScreen';
import { TestApiScreen } from '../screens/TestApiScreen';

const Stack = createNativeStackNavigator<RootStackParamList>();

export const AppNavigator: React.FC = () => {
  const { theme, colors } = useTheme();
  const { isAuthenticated } = useAuth();

  if (!theme || !colors) {
    return null;
  }

  return (
    <Stack.Navigator
      initialRouteName={isAuthenticated ? 'Home' : 'Login'}
      screenOptions={{
        headerShown: false, // Ocultar el header nativo ya que tenemos nuestra propia navbar
        contentStyle: {
          backgroundColor: colors.background || theme.colors.background,
        },
      }}
    >
      <Stack.Screen
        name="Login"
        component={LoginScreen}
        options={{ title: 'Iniciar Sesión' }}
      />
      <Stack.Screen
        name="Signup"
        component={SignupScreen}
        options={{ title: 'Registrarse' }}
      />
      <Stack.Screen
        name="Home"
        component={HomeScreen}
        options={{ title: 'Cursos Disponibles' }}
      />
      <Stack.Screen
        name="CourseDetail"
        component={CourseDetailScreen}
        options={{ title: 'Detalle del Curso' }}
      />
      <Stack.Screen
        name="Profile"
        component={ProfileScreen}
        options={{ title: 'Perfil' }}
      />
      <Stack.Screen
        name="MyCourses"
        component={MyCoursesScreen}
        options={{ title: 'Mis Cursos' }}
      />
      <Stack.Screen
        name="CreateCourse"
        component={CreateCourseScreen}
        options={{ title: 'Crear Curso' }}
      />
      <Stack.Screen
        name="EditCourse"
        component={EditCourseScreen}
        options={{ title: 'Editar Curso' }}
      />
      <Stack.Screen
        name="CourseManagement"
        component={CourseManagementScreen}
        options={{ title: 'Gestionar Curso' }}
      />
      <Stack.Screen
        name="CourseContent"
        component={CourseContentScreen}
        options={{ title: 'Contenido del Curso' }}
      />
      <Stack.Screen
        name="TeacherActivities"
        component={TeacherActivitiesScreen}
        options={{ title: 'Actividades' }}
      />
      <Stack.Screen
        name="TeacherGroups"
        component={TeacherGroupsScreen}
        options={{ title: 'Grupos' }}
      />
      <Stack.Screen
        name="TeacherContent"
        component={TeacherContentScreen}
        options={{ title: 'Contenido' }}
      />
      <Stack.Screen
        name="TeacherCategories"
        component={TeacherCategoriesScreen}
        options={{ title: 'Categorías' }}
      />
      <Stack.Screen
        name="CategoryDetail"
        component={CategoryDetailScreen}
        options={{ title: 'Detalle de Categoría' }}
      />
      <Stack.Screen
        name="ViewGroups"
        component={ViewGroupsScreen}
        options={{ title: 'Ver Grupos' }}
      />
      <Stack.Screen
        name="CreateCategory"
        component={CreateCategoryScreen}
        options={{ title: 'Crear Categoría' }}
      />
      <Stack.Screen
        name="CreateActivity"
        component={CreateActivityScreen}
        options={{ title: 'Crear Actividad' }}
      />
      <Stack.Screen
        name="EditActivity"
        component={EditActivityScreen}
        options={{ title: 'Editar Actividad' }}
      />
      <Stack.Screen
        name="StudentActivities"
        component={StudentActivitiesScreen}
        options={{ title: 'Actividades' }}
      />
      <Stack.Screen
        name="StudentContent"
        component={StudentContentScreen}
        options={{ title: 'Contenido' }}
      />
      <Stack.Screen
        name="StudentGrades"
        component={StudentGradesScreen}
        options={{ title: 'Calificaciones' }}
      />
      <Stack.Screen
        name="StudentCategories"
        component={StudentCategoriesScreen}
        options={{ title: 'Categorías' }}
      />
      <Stack.Screen
        name="SubmitActivity"
        component={SubmitActivityScreen}
        options={{ title: 'Entregar Actividad' }}
      />
      <Stack.Screen
        name="Classmates"
        component={ClassmatesScreen}
        options={{ title: 'Compañeros' }}
      />
      <Stack.Screen
        name="TeacherStudents"
        component={TeacherStudentsScreen}
        options={{ title: 'Estudiantes' }}
      />
      <Stack.Screen
        name="EditProfile"
        component={EditProfileScreen}
        options={{ title: 'Editar Perfil' }}
      />
      <Stack.Screen
        name="TestApi"
        component={TestApiScreen}
        options={{ title: 'Test API' }}
      />
    </Stack.Navigator>
  );
};

