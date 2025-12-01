/**
 * Contenedor de inyección de dependencias
 * Aquí se configuran todas las dependencias de la aplicación
 */
import {
  ICourseRepository,
  IAuthRepository,
  ICategoryRepository,
  IActivityRepository,
  IGroupRepository,
  IUserRepository,
  ICourseMembershipRepository,
  IGroupMembershipRepository,
} from '../domain/repositories';
import {
  CourseRepositoryImpl,
  AuthRepositoryImpl,
  CategoryRepositoryImpl,
  ActivityRepositoryImpl,
  GroupRepositoryImpl,
  UserRepositoryImpl,
  CourseMembershipRepositoryImpl,
  GroupMembershipRepositoryImpl,
} from '../data/repositories';
import {
  CourseApiDataSource,
  AuthApiDataSource,
  CategoryApiDataSource,
  ActivityApiDataSource,
  GroupApiDataSource,
  UserApiDataSource,
  CourseMembershipApiDataSource,
  GroupMembershipApiDataSource,
} from '../data/datasources';
import {
  GetAllCoursesUseCase,
  GetCourseByIdUseCase,
  GetCoursesByCreatorIdUseCase,
  CreateCourseUseCase,
  UpdateCourseUseCase,
  DeleteCourseUseCase,
  GetCategoriesByCourseIdUseCase,
  GetCategoryByIdUseCase,
  CreateCategoryUseCase,
  UpdateCategoryUseCase,
  DeleteCategoryUseCase,
  GetActivitiesByCategoryIdUseCase,
  GetActivityByIdUseCase,
  CreateActivityUseCase,
  UpdateActivityUseCase,
  DeleteActivityUseCase,
  GetGroupsByCategoryIdUseCase,
  GetGroupByIdUseCase,
  CreateGroupUseCase,
  UpdateGroupUseCase,
  DeleteGroupUseCase,
  GetUserByIdUseCase,
  GetUserByAuthIdUseCase,
  GetUserByEmailUseCase,
  CreateUserUseCase,
  UpdateUserUseCase,
  DeleteUserUseCase,
  LoginUseCase,
  SignupUseCase,
  RefreshTokenUseCase,
  LogoutUseCase,
  VerifyTokenUseCase,
  EnrollInCourseUseCase,
  JoinCourseByCodeUseCase,
  JoinGroupUseCase,
  LeaveGroupUseCase,
  AddStudentToGroupUseCase,
  RemoveStudentFromGroupUseCase,
} from '../domain/usecases';
import { AppConfig } from '../infrastructure';
import { ApiClient } from '../infrastructure/api/apiClient';
import { DatabaseService } from '../infrastructure/api/databaseService';

/**
 * Configuración de dependencias
 * En una aplicación real, se podría usar una librería como InversifyJS o similar
 */
export class DIContainer {
  // API Clients
  private apiClient = new ApiClient(AppConfig.api.baseUrl);
  private databaseService = new DatabaseService(this.apiClient);

  // Data Sources
  private courseDataSource = new CourseApiDataSource(this.databaseService);
  private authDataSource = new AuthApiDataSource(AppConfig.auth.baseUrl, AppConfig.auth.dbName);
  private categoryDataSource = new CategoryApiDataSource(this.databaseService);
  private activityDataSource = new ActivityApiDataSource(this.databaseService);
  private groupDataSource = new GroupApiDataSource(this.databaseService);
  private userDataSource = new UserApiDataSource(this.databaseService);
  private courseMembershipDataSource = new CourseMembershipApiDataSource(this.databaseService);
  private groupMembershipDataSource = new GroupMembershipApiDataSource(this.databaseService);

  // Repositories
  private courseRepository: ICourseRepository = new CourseRepositoryImpl(
    this.courseDataSource
  );
  private authRepository: IAuthRepository = new AuthRepositoryImpl(
    this.authDataSource
  );
  private categoryRepository: ICategoryRepository = new CategoryRepositoryImpl(
    this.categoryDataSource
  );
  private activityRepository: IActivityRepository = new ActivityRepositoryImpl(
    this.activityDataSource
  );
  private groupRepository: IGroupRepository = new GroupRepositoryImpl(
    this.groupDataSource
  );
  private userRepository: IUserRepository = new UserRepositoryImpl(
    this.userDataSource
  );
  public courseMembershipRepository: ICourseMembershipRepository = new CourseMembershipRepositoryImpl(
    this.courseMembershipDataSource
  );
  public groupMembershipRepository: IGroupMembershipRepository = new GroupMembershipRepositoryImpl(
    this.groupMembershipDataSource
  );

  // Use Cases - Course
  public getAllCoursesUseCase = new GetAllCoursesUseCase(this.courseRepository);
  public getCourseByIdUseCase = new GetCourseByIdUseCase(this.courseRepository);
  public getCoursesByCreatorIdUseCase = new GetCoursesByCreatorIdUseCase(this.courseRepository);
  public createCourseUseCase = new CreateCourseUseCase(this.courseRepository);
  public updateCourseUseCase = new UpdateCourseUseCase(this.courseRepository);
  public deleteCourseUseCase = new DeleteCourseUseCase(this.courseRepository);

  // Use Cases - Category
  public getCategoriesByCourseIdUseCase = new GetCategoriesByCourseIdUseCase(this.categoryRepository);
  public getCategoryByIdUseCase = new GetCategoryByIdUseCase(this.categoryRepository);
  public createCategoryUseCase = new CreateCategoryUseCase(this.categoryRepository);
  public updateCategoryUseCase = new UpdateCategoryUseCase(this.categoryRepository);
  public deleteCategoryUseCase = new DeleteCategoryUseCase(this.categoryRepository);

  // Use Cases - Activity
  public getActivitiesByCategoryIdUseCase = new GetActivitiesByCategoryIdUseCase(this.activityRepository);
  public getActivityByIdUseCase = new GetActivityByIdUseCase(this.activityRepository);
  public createActivityUseCase = new CreateActivityUseCase(this.activityRepository);
  public updateActivityUseCase = new UpdateActivityUseCase(this.activityRepository);
  public deleteActivityUseCase = new DeleteActivityUseCase(this.activityRepository);

  // Use Cases - Group
  public getGroupsByCategoryIdUseCase = new GetGroupsByCategoryIdUseCase(this.groupRepository);
  public getGroupByIdUseCase = new GetGroupByIdUseCase(this.groupRepository);
  public createGroupUseCase = new CreateGroupUseCase(this.groupRepository);
  public updateGroupUseCase = new UpdateGroupUseCase(this.groupRepository);
  public deleteGroupUseCase = new DeleteGroupUseCase(this.groupRepository);

  // Use Cases - User
  public getUserByIdUseCase = new GetUserByIdUseCase(this.userRepository);
  public getUserByAuthIdUseCase = new GetUserByAuthIdUseCase(this.userRepository);
  public getUserByEmailUseCase = new GetUserByEmailUseCase(this.userRepository);
  public createUserUseCase = new CreateUserUseCase(this.userRepository);
  public updateUserUseCase = new UpdateUserUseCase(this.userRepository);
  public deleteUserUseCase = new DeleteUserUseCase(this.userRepository);

  // Use Cases - Auth
  public loginUseCase = new LoginUseCase(this.authRepository);
  public signupUseCase = new SignupUseCase(this.authRepository);
  public refreshTokenUseCase = new RefreshTokenUseCase(this.authRepository);
  public logoutUseCase = new LogoutUseCase(this.authRepository);
  public verifyTokenUseCase = new VerifyTokenUseCase(this.authRepository);

  // Use Cases - Course Membership
  public enrollInCourseUseCase = new EnrollInCourseUseCase(this.courseMembershipRepository);
  public joinCourseByCodeUseCase = new JoinCourseByCodeUseCase(
    this.courseMembershipRepository,
    this.courseRepository
  );

  // Use Cases - Group Membership
  public joinGroupUseCase = new JoinGroupUseCase(
    this.groupMembershipRepository,
    this.groupRepository,
    this.categoryRepository
  );
  public leaveGroupUseCase = new LeaveGroupUseCase(this.groupMembershipRepository);
  public addStudentToGroupUseCase = new AddStudentToGroupUseCase(
    this.groupMembershipRepository,
    this.groupRepository,
    this.categoryRepository
  );
  public removeStudentFromGroupUseCase = new RemoveStudentFromGroupUseCase(this.groupMembershipRepository);

  /**
   * Establece el token de autenticación en todos los DataSources
   */
  setAuthToken(token: string) {
    this.courseDataSource.setAuthToken(token);
    this.categoryDataSource.setAuthToken(token);
    this.activityDataSource.setAuthToken(token);
    this.groupDataSource.setAuthToken(token);
    this.userDataSource.setAuthToken(token);
    this.courseMembershipDataSource.setAuthToken(token);
    this.groupMembershipDataSource.setAuthToken(token);
  }

  /**
   * Limpia el token de autenticación de todos los DataSources
   */
  clearAuthToken() {
    this.databaseService.clearAuthToken();
  }

  /**
   * Obtiene el DatabaseService (para uso interno)
   */
  getDatabaseService(): DatabaseService {
    return this.databaseService;
  }

  /**
   * Obtiene una instancia del contenedor (Singleton)
   */
  private static instance: DIContainer;

  static getInstance(): DIContainer {
    if (!DIContainer.instance) {
      DIContainer.instance = new DIContainer();
    }
    return DIContainer.instance;
  }
}

