export {
  CreateAdminRequest,
  UpdateAdminRequest,
  UpdateAdminProfileRequest,
  AdminLoginRequest,
  ChangeAdminPasswordRequest,
  ActivateAdminRequest,
  ForgotAdminPasswordRequest,
  ResetAdminPasswordRequest,
  AdminIdParam,
  PaginationQuery,
//   AdminEventListQuery,
} from './admin.requests.js';
export type {
  CreateAdminInput,
  UpdateAdminInput,
  UpdateAdminProfileInput,
  AdminLoginInput,
  ChangeAdminPasswordInput,
  ActivateAdminInput,
  ForgotAdminPasswordInput,
  ResetAdminPasswordInput,
  AdminIdParamInput,
  PaginationQueryInput,
//   AdminEventListQueryInput,
} from './admin.requests.js';

export {
  AdminRoleSchema,
  AdminResponse,
  AdminAuthResponse,
  PaginatedAdminsResponse,
} from './admin.responses.js';
export type {
  AdminRole,
  AdminResponseType,
  AdminAuthResponseType,
  PaginatedAdminsResponseType,
} from './admin.responses.js';

export {
  PlatformStatsResponse,
  AdminUserResponse,
  PaginatedUsersResponse,
  UpdateUserStatusRequest,
} from './admin.management.js';
export type {
  PlatformStatsResponseType,
  AdminUserResponseType,
  PaginatedUsersResponseType,
  UpdateUserStatusInput,
} from './admin.management.js';