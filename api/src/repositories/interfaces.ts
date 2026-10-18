import type { InferInsertModel } from 'drizzle-orm';
import type { UserEntity, UserRefreshSessionEntity, OtpCodeEntity, AdminEntity, AdminTokenEntity, AdminTokenPurpose, RoleEntity, RoleName, CategorieEntity, ShopEntity, ShopPhotoEntity, ServiceEntity, ServicePhotoEntity, AvailabilityEntity, DayOfWeek, BookingEntity, BookingStatus, AvisEntity, FavorisEntity, NotificationEntity } from '../entities/index.js';
import type { PaginationQueryInput } from '../contracts/v1/admin/index.js';
import type { ShopListQueryInput } from '../contracts/v1/shop/shop.requests.js';
import type { ServiceListQueryInput } from '../contracts/v1/service/service.requests.js';
import type { AvailabilityListQueryInput } from '../contracts/v1/availability/availability.requests.js';
import type { BookingListQueryInput } from '../contracts/v1/booking/booking.requests.js';
import type { AvisListQueryInput } from '../contracts/v1/avis/avis.requests.js';
import type { NotificationListQueryInput } from '../contracts/v1/notification/notification.requests.js';
import type { shops, photosshops, services, photosServices, availabilitys, bookings, avis, notifications, categories } from '../db/schema.js';

// Re-export entity types for backward compatibility within the codebase
export type UserProfile = UserEntity;
export type OtpCode = OtpCodeEntity;
export type { AdminEntity, AdminTokenEntity, AdminTokenPurpose };
export type { RoleEntity, RoleName, CategorieEntity, ShopEntity, ShopPhotoEntity, ServiceEntity, ServicePhotoEntity, AvailabilityEntity, DayOfWeek, BookingEntity, BookingStatus, AvisEntity, FavorisEntity, NotificationEntity };

export type OtpPurpose = OtpCodeEntity['purpose'];

// ── Write models ──
// Insert: DB defaults (id, createdAt, isActive, position, ...) are optional.
// Update: every column optional; `undefined` values are ignored by drizzle's `.set()`.

export type UpdateOf<T> = { [K in Exclude<keyof T, 'id' | 'createdAt' | 'updatedAt'>]?: T[K] | undefined };

export type NewCategorie = InferInsertModel<typeof categories>;
export type NewShop = InferInsertModel<typeof shops>;
export type NewShopPhoto = InferInsertModel<typeof photosshops>;
export type NewService = InferInsertModel<typeof services>;
export type NewServicePhoto = InferInsertModel<typeof photosServices>;
export type NewAvailability = InferInsertModel<typeof availabilitys>;
export type NewBooking = InferInsertModel<typeof bookings>;
export type NewAvis = InferInsertModel<typeof avis>;
export type NewNotification = InferInsertModel<typeof notifications>;

// ── Paginated result ──

export interface PaginatedResult<T> {
  data: T[];
  total: number;
  page: number;
  limit: number;
}

// ── OTP Repository ──

export interface IOtpRepo {
  invalidateAll(userId: string, purpose: OtpPurpose): Promise<void>;
  create(otp: OtpCode): Promise<OtpCode>;
  findById(id: string): Promise<OtpCode | null>;
  findByEmail(email: string): Promise<OtpCode | null>;
  findByUserIdAndPurpose(userId: string, purpose: OtpPurpose): Promise<OtpCode[]>;
  update(id: string, data: Partial<OtpCode>): Promise<OtpCode | null>;
}

// ── Role Repository ──

export interface IRoleRepo {
  findById(id: string): Promise<RoleEntity | null>;
  findByName(name: RoleName): Promise<RoleEntity | null>;
  findAll(): Promise<RoleEntity[]>;
}

// ── User Repository ──

export interface IUserRepo {
  create(user: UserProfile): Promise<UserProfile>;
  findById(id: string): Promise<UserProfile | null>;
  findByEmail(email: string): Promise<UserProfile | null>;
  findByPhone(phone: string): Promise<UserProfile | null>;
  searchActive(query: string, excludeUserId: string, limit: number): Promise<UserProfile[]>;
  update(id: string, data: UpdateOf<UserProfile>): Promise<UserProfile | null>;
  updatePassword(id: string, passwordHash: string): Promise<void>;
  delete(id: string): Promise<boolean>;
  findAll(query: PaginationQueryInput): Promise<PaginatedResult<UserProfile>>;
  countAll(): Promise<number>;
  countRecent(sinceDays: number): Promise<number>;
}

// ── User Refresh Session Repository ──

export interface IUserRefreshSessionRepo {
  create(session: UserRefreshSessionEntity): Promise<UserRefreshSessionEntity>;
  findById(id: string): Promise<UserRefreshSessionEntity | null>;
  findByTokenHash(tokenHash: string): Promise<UserRefreshSessionEntity | null>;
  rotate(currentId: string, replacement: UserRefreshSessionEntity): Promise<boolean>;
  revoke(id: string): Promise<void>;
  revokeFamily(familyId: string): Promise<void>;
  revokeAllForUser(userId: string): Promise<void>;
}

// ── Admin Repository ──

export interface IAdminRepo {
  create(admin: AdminEntity): Promise<AdminEntity>;
  findById(id: string): Promise<AdminEntity | null>;
  findByEmail(email: string): Promise<AdminEntity | null>;
  findByPhone(phoneNumber: string): Promise<AdminEntity | null>;
  findAll(query: PaginationQueryInput): Promise<PaginatedResult<AdminEntity>>;
  update(id: string, data: UpdateOf<AdminEntity>): Promise<AdminEntity | null>;
  delete(id: string): Promise<boolean>;
  /** Count active super_admins, optionally excluding one admin id (used for lockout guards). */
  countActiveSuperAdmins(excludeId?: string): Promise<number>;
}

// ── Admin Token Repository (activation & password reset) ──

export interface IAdminTokenRepo {
  create(token: AdminTokenEntity): Promise<AdminTokenEntity>;
  /** Find an unused, unexpired token by its hash and purpose. */
  findValidByHash(tokenHash: string, purpose: AdminTokenPurpose): Promise<AdminTokenEntity | null>;
  markUsed(id: string): Promise<void>;
  /** Invalidate all outstanding tokens for an admin + purpose (e.g. before issuing a new one). */
  invalidateAll(adminId: string, purpose: AdminTokenPurpose): Promise<void>;
}

// ── Categorie Repository ──

export interface ICategorieRepo {
  create(categorie: NewCategorie): Promise<CategorieEntity>;
  findById(id: string): Promise<CategorieEntity | null>;
  findByName(name: string): Promise<CategorieEntity | null>;
  findAll(): Promise<CategorieEntity[]>;
  update(id: string, data: UpdateOf<CategorieEntity>): Promise<CategorieEntity | null>;
  delete(id: string): Promise<boolean>;
}

// ── Shop Repository ──

export interface IShopRepo {
  create(shop: NewShop): Promise<ShopEntity>;
  findById(id: string): Promise<ShopEntity | null>;
  findByOwnerId(ownerId: string): Promise<ShopEntity[]>;
  findAll(query: ShopListQueryInput): Promise<PaginatedResult<ShopEntity>>;
  update(id: string, data: UpdateOf<ShopEntity>): Promise<ShopEntity | null>;
  delete(id: string): Promise<boolean>;
  countAll(): Promise<number>;
}

// ── Shop Photo Repository ──

export interface IShopPhotoRepo {
  create(photo: NewShopPhoto): Promise<ShopPhotoEntity>;
  findById(id: string): Promise<ShopPhotoEntity | null>;
  findByShopId(shopId: string): Promise<ShopPhotoEntity[]>;
  findPrimaryByShopId(shopId: string): Promise<ShopPhotoEntity | null>;
  countByShopId(shopId: string): Promise<number>;
  /** Position to give a photo appended at the end of the shop's gallery. */
  nextPosition(shopId: string): Promise<number>;
  update(id: string, data: UpdateOf<ShopPhotoEntity>): Promise<ShopPhotoEntity | null>;
  /** Make `photoId` the shop's only primary photo. */
  setPrimary(shopId: string, photoId: string): Promise<ShopPhotoEntity | null>;
  /** Rewrite positions from the ordered list of IDs (index = position). */
  reorder(shopId: string, photoIds: string[]): Promise<ShopPhotoEntity[]>;
  delete(id: string): Promise<boolean>;
}

// ── Service Repository ──

export interface IServiceRepo {
  create(service: NewService): Promise<ServiceEntity>;
  findById(id: string): Promise<ServiceEntity | null>;
  findByShopId(shopId: string, onlyActive?: boolean): Promise<ServiceEntity[]>;
  findAll(query: ServiceListQueryInput): Promise<PaginatedResult<ServiceEntity>>;
  update(id: string, data: UpdateOf<ServiceEntity>): Promise<ServiceEntity | null>;
  delete(id: string): Promise<boolean>;
}

// ── Service Photo Repository ──

export interface IServicePhotoRepo {
  create(photo: NewServicePhoto): Promise<ServicePhotoEntity>;
  findById(id: string): Promise<ServicePhotoEntity | null>;
  findByServiceId(serviceId: string): Promise<ServicePhotoEntity[]>;
  countByServiceId(serviceId: string): Promise<number>;
  nextPosition(serviceId: string): Promise<number>;
  update(id: string, data: UpdateOf<ServicePhotoEntity>): Promise<ServicePhotoEntity | null>;
  reorder(serviceId: string, photoIds: string[]): Promise<ServicePhotoEntity[]>;
  delete(id: string): Promise<boolean>;
}

// ── Availability Repository ──

export interface IAvailabilityRepo {
  create(availability: NewAvailability): Promise<AvailabilityEntity>;
  findById(id: string): Promise<AvailabilityEntity | null>;
  findByShopId(shopId: string, query?: AvailabilityListQueryInput): Promise<AvailabilityEntity[]>;
  /**
   * Active slots that apply to `date` (YYYY-MM-DD): the rows set for that exact
   * date when any exist (override), otherwise the weekly rows for `dayOfWeek`.
   * An override with only inactive rows means the shop is closed that day (empty list).
   */
  findForDate(shopId: string, date: string, dayOfWeek: DayOfWeek): Promise<AvailabilityEntity[]>;
  update(id: string, data: UpdateOf<AvailabilityEntity>): Promise<AvailabilityEntity | null>;
  delete(id: string): Promise<boolean>;
}

// ── Booking Repository ──

/** List filters from the contract, plus the caller's scope set by the route. */
export type BookingRepoQuery = BookingListQueryInput & {
  customerId?: string | undefined;
  ownerId?: string | undefined;
};

export interface IBookingRepo {
  create(booking: NewBooking): Promise<BookingEntity>;
  /**
   * Insert only if the shop has no PENDING/ACCEPTED booking overlapping the
   * slot (serialized per shop with an advisory lock). Returns null on conflict.
   */
  createIfNoOverlap(shopId: string, booking: NewBooking): Promise<BookingEntity | null>;
  findById(id: string): Promise<BookingEntity | null>;
  findAll(query: BookingRepoQuery): Promise<PaginatedResult<BookingEntity>>;
  /** PENDING/ACCEPTED bookings of a shop overlapping [startAt, endAt[. */
  findActiveOverlapping(shopId: string, startAt: Date, endAt: Date, excludeId?: string): Promise<BookingEntity[]>;
  /** ID of the shop the booking's service belongs to (ownership checks). */
  findShopId(bookingId: string): Promise<string | null>;
  updateStatus(id: string, status: BookingStatus): Promise<BookingEntity | null>;
  update(id: string, data: UpdateOf<BookingEntity>): Promise<BookingEntity | null>;
  countAll(): Promise<number>;
  countStartingBetween(from: Date, to: Date): Promise<number>;
  countByStatus(): Promise<Record<BookingStatus, number>>;
}

// ── Avis Repository ──

export interface RatingSummary {
  averageRating: number | null;
  totalReviews: number;
}

export interface IAvisRepo {
  create(avis: NewAvis): Promise<AvisEntity>;
  findById(id: string): Promise<AvisEntity | null>;
  findByBookingId(bookingId: string): Promise<AvisEntity | null>;
  findAll(query: AvisListQueryInput): Promise<PaginatedResult<AvisEntity>>;
  ratingSummary(filter: { shopId?: string | undefined; serviceId?: string | undefined }): Promise<RatingSummary>;
  update(id: string, data: UpdateOf<AvisEntity>): Promise<AvisEntity | null>;
  delete(id: string): Promise<boolean>;
}

// ── Favoris Repository ──

export interface IFavorisRepo {
  /** Idempotent: returns the existing row when the shop is already a favorite. */
  add(userId: string, shopId: string): Promise<FavorisEntity>;
  remove(userId: string, shopId: string): Promise<boolean>;
  exists(userId: string, shopId: string): Promise<boolean>;
  findByUserId(userId: string): Promise<FavorisEntity[]>;
}

// ── Notification Repository ──

export interface INotificationRepo {
  create(notification: NewNotification): Promise<NotificationEntity>;
  createMany(notifications: NewNotification[]): Promise<NotificationEntity[]>;
  findById(id: string): Promise<NotificationEntity | null>;
  findByUserId(userId: string, query: NotificationListQueryInput): Promise<PaginatedResult<NotificationEntity>>;
  countUnread(userId: string): Promise<number>;
  /** Mark the given notifications (or all of them when `ids` is omitted) as read. Returns the number updated. */
  markRead(userId: string, ids?: string[]): Promise<number>;
  delete(id: string): Promise<boolean>;
}
