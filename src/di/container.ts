/**
 * Contenedor de inyección de dependencias
 * Aquí se configuran todas las dependencias de la aplicación
 */
import {
  ICourseRepository,
  IAuthRepository,
  ICategoryRepository,
  IActivityRepository,
  IActivitySubmissionRepository,
  IGroupRepository,
  IUserRepository,
  ICourseMembershipRepository,
  IGroupMembershipRepository,
  IContentRepository,
} from '../domain/repositories';
import {
  CourseRepositoryImpl,
  AuthRepositoryImpl,
  CategoryRepositoryImpl,
  ActivityRepositoryImpl,
  ActivitySubmissionRepositoryImpl,
  GroupRepositoryImpl,
  UserRepositoryImpl,
  CourseMembershipRepositoryImpl,
  GroupMembershipRepositoryImpl,
  ContentRepositoryImpl,
} from '../data/repositories';
import {
  CourseApiDataSource,
  AuthApiDataSource,
  CategoryApiDataSource,
  ActivityApiDataSource,
  ActivitySubmissionApiDataSource,
  GroupApiDataSource,
  UserApiDataSource,
  CourseMembershipApiDataSource,
  GroupMembershipApiDataSource,
  ContentApiDataSource,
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
  GetCourseMembershipsByCourseIdUseCase,
  GetCourseMembershipsByUserIdUseCase,
  GetCourseMembershipByIdUseCase,
  DeleteCourseMembershipUseCase,
  GetStudentsByCourseIdUseCase,
  JoinGroupUseCase,
  LeaveGroupUseCase,
  AddStudentToGroupUseCase,
  RemoveStudentFromGroupUseCase,
  GetGroupMembershipsByGroupIdUseCase,
  GetGroupMembershipsByUserIdUseCase,
  GetGroupMembershipByIdUseCase,
  GetGroupMembershipByGroupIdAndUserIdUseCase,
  DeleteGroupMembershipUseCase,
  CreateContentUseCase,
  GetContentsByCourseIdUseCase,
  GetContentsByCategoryIdUseCase,
  GetContentByIdUseCase,
  UpdateContentUseCase,
  DeleteContentUseCase,
  CreateActivitySubmissionUseCase,
  GetActivitySubmissionByIdUseCase,
  GetActivitySubmissionsByActivityIdUseCase,
  GetActivitySubmissionsByUserIdUseCase,
  GetActivitySubmissionByActivityIdAndUserIdUseCase,
  UpdateActivitySubmissionUseCase,
  DeleteActivitySubmissionUseCase,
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
  private activitySubmissionDataSource = new ActivitySubmissionApiDataSource(this.databaseService);
  private groupDataSource = new GroupApiDataSource(this.databaseService);
  private userDataSource = new UserApiDataSource(this.databaseService);
  private courseMembershipDataSource = new CourseMembershipApiDataSource(this.databaseService);
  private groupMembershipDataSource = new GroupMembershipApiDataSource(this.databaseService);
  private contentDataSource = new ContentApiDataSource(this.databaseService);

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
  private activitySubmissionRepository: IActivitySubmissionRepository = new ActivitySubmissionRepositoryImpl(
    this.activitySubmissionDataSource
  );
  private groupRepository: IGroupRepository = new GroupRepositoryImpl(
    this.groupDataSource
  );
  private userRepository: IUserRepository = new UserRepositoryImpl(
    this.userDataSource
  );
  private courseMembershipRepository: ICourseMembershipRepository = new CourseMembershipRepositoryImpl(
    this.courseMembershipDataSource
  );
  private groupMembershipRepository: IGroupMembershipRepository = new GroupMembershipRepositoryImpl(
    this.groupMembershipDataSource
  );
  private contentRepository: IContentRepository = new ContentRepositoryImpl(
    this.contentDataSource
  );

  // Use Cases - Course
  public getAllCoursesUseCase = new GetAllCoursesUseCase(this.courseRepository);
  public getCourseByIdUseCase = new GetCourseByIdUseCase(this.courseRepository);
  public getCoursesByCreatorIdUseCase = new GetCoursesByCreatorIdUseCase(this.courseRepository);
  public createCourseUseCase = new CreateCourseUseCase(this.courseRepository);
  public updateCourseUseCase = new UpdateCourseUseCase(this.courseRepository);
  // deleteCourseUseCase se inicializa después de todos los repositorios para evitar dependencias circulares

  // Use Cases - Category
  public getCategoriesByCourseIdUseCase = new GetCategoriesByCourseIdUseCase(this.categoryRepository);
  public getCategoryByIdUseCase = new GetCategoryByIdUseCase(this.categoryRepository);
  public createCategoryUseCase = new CreateCategoryUseCase(this.categoryRepository);
  public updateCategoryUseCase = new UpdateCategoryUseCase(this.categoryRepository);
  // deleteCategoryUseCase se inicializa después para evitar dependencias circulares

  // Use Cases - Activity
  public getActivitiesByCategoryIdUseCase = new GetActivitiesByCategoryIdUseCase(this.activityRepository);
  public getActivityByIdUseCase = new GetActivityByIdUseCase(this.activityRepository);
  public createActivityUseCase = new CreateActivityUseCase(this.activityRepository);
  public updateActivityUseCase = new UpdateActivityUseCase(this.activityRepository);
  public deleteActivityUseCase = new DeleteActivityUseCase(
    this.activityRepository,
    this.activitySubmissionRepository
  );

  // Use Cases - Group
  public getGroupsByCategoryIdUseCase = new GetGroupsByCategoryIdUseCase(this.groupRepository);
  public getGroupByIdUseCase = new GetGroupByIdUseCase(this.groupRepository);
  public createGroupUseCase = new CreateGroupUseCase(this.groupRepository);
  public updateGroupUseCase = new UpdateGroupUseCase(this.groupRepository);
  // deleteGroupUseCase se inicializa después para evitar dependencias circulares

  // Use Cases - User
  public getUserByIdUseCase = new GetUserByIdUseCase(this.userRepository);
  public getUserByAuthIdUseCase = new GetUserByAuthIdUseCase(this.userRepository);
  public getUserByEmailUseCase = new GetUserByEmailUseCase(this.userRepository);
  public createUserUseCase = new CreateUserUseCase(this.userRepository);
  public updateUserUseCase = new UpdateUserUseCase(this.userRepository);
  // deleteUserUseCase se inicializa después para evitar dependencias circulares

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
  public getCourseMembershipsByCourseIdUseCase = new GetCourseMembershipsByCourseIdUseCase(this.courseMembershipRepository);
  public getCourseMembershipsByUserIdUseCase = new GetCourseMembershipsByUserIdUseCase(this.courseMembershipRepository);
  public getCourseMembershipByIdUseCase = new GetCourseMembershipByIdUseCase(this.courseMembershipRepository);
  public deleteCourseMembershipUseCase = new DeleteCourseMembershipUseCase(this.courseMembershipRepository);
  public getStudentsByCourseIdUseCase = new GetStudentsByCourseIdUseCase(this.courseMembershipRepository);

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
  public getGroupMembershipsByGroupIdUseCase = new GetGroupMembershipsByGroupIdUseCase(this.groupMembershipRepository);
  public getGroupMembershipsByUserIdUseCase = new GetGroupMembershipsByUserIdUseCase(this.groupMembershipRepository);
  public getGroupMembershipByIdUseCase = new GetGroupMembershipByIdUseCase(this.groupMembershipRepository);
  public getGroupMembershipByGroupIdAndUserIdUseCase = new GetGroupMembershipByGroupIdAndUserIdUseCase(this.groupMembershipRepository);
  public deleteGroupMembershipUseCase = new DeleteGroupMembershipUseCase(this.groupMembershipRepository);

  // Use Cases - Content
  public createContentUseCase = new CreateContentUseCase(this.contentRepository);
  public getContentsByCourseIdUseCase = new GetContentsByCourseIdUseCase(this.contentRepository);
  public getContentsByCategoryIdUseCase = new GetContentsByCategoryIdUseCase(this.contentRepository);
  public getContentByIdUseCase = new GetContentByIdUseCase(this.contentRepository);
  public updateContentUseCase = new UpdateContentUseCase(this.contentRepository);
  public deleteContentUseCase = new DeleteContentUseCase(this.contentRepository);

  // Use Cases - Activity Submission
  public createActivitySubmissionUseCase = new CreateActivitySubmissionUseCase(this.activitySubmissionRepository);
  public getActivitySubmissionByIdUseCase = new GetActivitySubmissionByIdUseCase(this.activitySubmissionRepository);
  public getActivitySubmissionsByActivityIdUseCase = new GetActivitySubmissionsByActivityIdUseCase(this.activitySubmissionRepository);
  public getActivitySubmissionsByUserIdUseCase = new GetActivitySubmissionsByUserIdUseCase(this.activitySubmissionRepository);
  public getActivitySubmissionByActivityIdAndUserIdUseCase = new GetActivitySubmissionByActivityIdAndUserIdUseCase(this.activitySubmissionRepository);
  public updateActivitySubmissionUseCase = new UpdateActivitySubmissionUseCase(this.activitySubmissionRepository);
  public deleteActivitySubmissionUseCase = new DeleteActivitySubmissionUseCase(this.activitySubmissionRepository);

  // Use Cases - Delete (con eliminación en cascada)
  // Se inicializan después de todos los repositorios para evitar dependencias circulares
  public deleteCourseUseCase = new DeleteCourseUseCase(
    this.courseRepository,
    this.categoryRepository,
    this.groupRepository,
    this.groupMembershipRepository,
    this.activityRepository,
    this.contentRepository,
    this.courseMembershipRepository,
    this.activitySubmissionRepository
  );

  public deleteGroupUseCase = new DeleteGroupUseCase(
    this.groupRepository,
    this.groupMembershipRepository,
    this.activitySubmissionRepository
  );

  public deleteCategoryUseCase = new DeleteCategoryUseCase(
    this.categoryRepository,
    this.groupRepository,
    this.groupMembershipRepository,
    this.activityRepository,
    this.contentRepository,
    this.activitySubmissionRepository
  );

  public deleteUserUseCase = new DeleteUserUseCase(
    this.userRepository,
    this.courseRepository,
    this.courseMembershipRepository,
    this.activitySubmissionRepository,
    this.deleteCourseUseCase
  );

  /**
   * Establece el token de autenticación en todos los DataSources
   */
  setAuthToken(token: string) {
    this.courseDataSource.setAuthToken(token);
    this.categoryDataSource.setAuthToken(token);
    this.activityDataSource.setAuthToken(token);
    this.activitySubmissionDataSource.setAuthToken(token);
    this.groupDataSource.setAuthToken(token);
    this.userDataSource.setAuthToken(token);
    this.courseMembershipDataSource.setAuthToken(token);
    this.groupMembershipDataSource.setAuthToken(token);
    this.contentDataSource.setAuthToken(token);
  }

  /**
   * Limpia el token de autenticación de todos los DataSources
   */
  clearAuthToken() {
    this.databaseService.clearAuthToken();
  }

  /**
   * Obtiene el DatabaseService (para uso interno solamente)
   * @deprecated Este método no debería usarse desde Presentation. Usar casos de uso en su lugar.
   */
  private getDatabaseService(): DatabaseService {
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

