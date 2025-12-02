import { NavigatorScreenParams } from '@react-navigation/native';

/**
 * Tipos de parámetros para las rutas de navegación
 */
export type RootStackParamList = {
  Login: undefined;
  Signup: undefined;
  Home: undefined;
  CourseDetail: { courseId: string };
  Profile: undefined;
  MyCourses: undefined;
  CreateCourse: undefined;
  EditCourse: { courseId: string };
  CourseManagement: { courseId: string };
  CourseContent: { courseId: string };
  TeacherActivities: { courseId: string };
  TeacherGroups: { courseId: string };
  TeacherContent: { courseId: string };
  TeacherCategories: { courseId: string };
  CategoryDetail: { categoryId: string; courseId: string };
  ViewGroups: { courseId: string };
  CreateCategory: { courseId: string };
  CreateActivity: { categoryId: string };
  EditActivity: { activityId: string; courseId: string };
  StudentActivities: { courseId: string };
  StudentContent: { courseId: string };
  StudentGrades: { courseId: string };
  StudentCategories: { courseId: string };
  SubmitActivity: { activityId: string; courseId: string };
  Classmates: { courseId: string };
  TeacherStudents: { courseId: string };
  EditProfile: undefined;
  TestApi: undefined;
};

declare global {
  namespace ReactNavigation {
    interface RootParamList extends RootStackParamList {}
  }
}

