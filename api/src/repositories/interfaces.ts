import type { OwnerAvisListQueryInput } from '../contracts/v1/avis/avis.requests.js';
import type { AdminBookingListQueryInput } from '../contracts/v1/admin/admin.management.js';
import type { InferInsertModel } from 'drizzle-orm';
import type { UserEntity, UserRefreshSessionEntity, OtpCodeEntity, AdminEntity, AdminTokenEntity, AdminTokenPurpose, RoleEntity, RoleName, CategorieEntity, ShopEntity, ShopPhotoEntity, ServiceEntity, ServicePhotoEntity, AvailabilityEntity, DayOfWeek, BookingEntity, BookingStatus, AvisEntity, FavorisEntity, NotificationEntity } from '../entities/index.js';
import type { OwnerProfileEntity, SubscriptionEntity, SubscriptionStatus, ShopSettingsEntity, ShopClosureEntity, StaffMemberEntity, StaffInvitationEntity, ShopClientNoteEntity, PaymentEntity, PaymentMethod, SlotAlertEntity, PushTokenEntity, DevicePlatform, NotificationPreferenceEntity, NotificationChannel, AdminSessionEntity, AuditLogEntity, PlatformSettingsEntity } from '../entities/index.js';
import type { PaginationQueryInput } from '../contracts/v1/admin/index.js';
import type { ShopListQueryInput } from '../contracts/v1/shop/shop.requests.js';
import type { ServiceListQueryInput } from '../contracts/v1/service/service.requests.js';
import type { AvailabilityListQueryInput } from '../contracts/v1/availability/availability.requests.js';
import type { BookingListQueryInput } from '../contracts/v1/booking/booking.requests.js';
import type { AvisListQueryInput } from '../contracts/v1/avis/avis.requests.js';
import type { NotificationListQueryInput } from '../contracts/v1/notification/notification.requests.js';
import type { AdminAvisListQueryInput, AdminOwnerListQueryInput, AdminShopListQueryInput, AdminSubscriptionListQueryInput } from '../contracts/v1/admin/admin.management.js';
import type { ShopClosureListQueryInput } from '../contracts/v1/shop-closure/shop-closure.requests.js';
import type { StaffMemberListQueryInput } from '../contracts/v1/staff-member/staff-member.requests.js';
import type { PaymentListQueryInput } from '../contracts/v1/payment/payment.requests.js';
import type { SlotAlertListQueryInput } from '../contracts/v1/slot-alert/slot-alert.requests.js';
import type { AuditLogListQueryInput } from '../contracts/v1/audit-log/audit-log.requests.js';
import type { ShopClientListQueryInput } from '../contracts/v1/proprietaire/proprietaire.requests.js';
import type { shops, photosshops, services, photosServices, availabilitys, bookings, avis, notifications, categories } from '../db/schema.js';
import type { ownerProfiles, subscriptions, shopSettings, shopClosures, staffMembers, staffInvitations, payments, slotAlerts, adminSessions, auditLogs } from '../db/schema.js';

// Re-export entity types for backward compatibility within the codebase
export type UserProfile = UserEntity;
export type OtpCode = OtpCodeEntity;
export type { AdminEntity, AdminTokenEntity, AdminTokenPurpose };
export type { RoleEntity, RoleName, CategorieEntity, ShopEntity, ShopPhotoEntity, ServiceEntity, ServicePhotoEntity, AvailabilityEntity, DayOfWeek, BookingEntity, BookingStatus, AvisEntity, FavorisEntity, NotificationEntity };
export type { OwnerProfileEntity, SubscriptionEntity, SubscriptionStatus, ShopSettingsEntity, ShopClosureEntity, StaffMemberEntity, StaffInvitationEntity, ShopClientNoteEntity, PaymentEntity, PaymentMethod, SlotAlertEntity, PushTokenEntity, DevicePlatform, NotificationPreferenceEntity, NotificationChannel, AdminSessionEntity, AuditLogEntity, PlatformSettingsEntity };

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
export type NewOwnerProfile = InferInsertModel<typeof ownerProfiles>;
export type NewSubscription = InferInsertModel<typeof subscriptions>;
export type NewShopSettings = InferInsertModel<typeof shopSettings>;
export type NewShopClosure = InferInsertModel<typeof shopClosures>;
export type NewStaffMember = InferInsertModel<typeof staffMembers>;
export type NewStaffInvitation = InferInsertModel<typeof staffInvitations>;
export type NewPayment = InferInsertModel<typeof payments>;
export type NewSlotAlert = InferInsertModel<typeof slotAlerts>;
export type NewAdminSession = InferInsertModel<typeof adminSessions>;
export type NewAuditLog = InferInsertModel<typeof auditLogs>;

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
  /** Admin console list: every status, with owner, category and booking count. */
  findAllForAdmin(query: AdminShopListQueryInput): Promise<PaginatedResult<AdminShopRow>>;
  findForAdmin(id: string): Promise<AdminShopRow | null>;
}

/** Shop + what the admin console shows next to it (AdminShopResponse without the photo URL). */
export type AdminShopRow = ShopEntity & {
  ownerName: string;
  ownerEmail: string;
  categoryName: string;
  bookingsCount: number;
};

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
   * `staffId` omitted/null → hours of the whole shop; set → hours of that professional.
   */
  findForDate(shopId: string, date: string, dayOfWeek: DayOfWeek, staffId?: string | null): Promise<AvailabilityEntity[]>;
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
  /** Bookings of a shop starting in [from, to[, with client, service and professional. */
  findAgenda(shopId: string, from: Date, to: Date, filter?: AgendaFilter): Promise<AgendaBookingRow[]>;
  /** Next PENDING/ACCEPTED bookings of the given shops, soonest first. */
  findUpcoming(shopIds: string[], limit: number): Promise<AgendaBookingRow[]>;
  /** Clients who booked at least once in the shop, with their visit stats. */
  findShopClients(shopId: string, query: ShopClientListQueryInput): Promise<PaginatedResult<ShopClientRow>>;
  findShopClient(shopId: string, userId: string): Promise<ShopClientRow | null>;
  /** Owner dashboard counters over bookings starting in [from, to[. */
  statsForShops(shopIds: string[], from: Date, to: Date): Promise<BookingStats>;
  /** Clients whose first booking in these shops starts in [from, to[. */
  countNewClients(shopIds: string[], from: Date, to: Date): Promise<number>;
  /** Every booking of the platform (admin console), latest first. */
  findAllForAdmin(query: AdminBookingListQueryInput): Promise<PaginatedResult<AdminBookingRow>>;
}

export interface AgendaFilter {
  staffId?: string | undefined;
  customerId?: string | undefined;
  status?: BookingStatus | undefined;
}

/** Booking joined for the agenda; `customer.avatarKey` is turned into a URL by the service. */
export interface AdminBookingRow {
  id: string;
  clientName: string;
  shopName: string;
  serviceName: string;
  startAt: Date;
  status: BookingStatus;
}

export type AgendaBookingRow = BookingEntity & {
  customer: { id: string; firstName: string; lastName: string; phone: string | null; avatarKey: string | null };
  service: { id: string; name: string; durationMinutes: number };
  staff: { id: string; name: string; color: string } | null;
};

export interface ShopClientRow {
  userId: string;
  firstName: string;
  lastName: string;
  email: string;
  phone: string | null;
  avatarKey: string | null;
  /** COMPLETED bookings. */
  visitsCount: number;
  cancelledCount: number;
  /** Sum of `priceAtBooking` over COMPLETED bookings. */
  totalSpent: number;
  lastVisitAt: Date | null;
  nextBookingAt: Date | null;
}

export interface BookingStats {
  total: number;
  pending: number;
  cancelled: number;
  /** Minutes of PENDING/ACCEPTED/COMPLETED bookings (occupancy rate numerator). */
  bookedMinutes: number;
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
  ratingSummary(filter: { shopId?: string | undefined; serviceId?: string | undefined; shopIds?: string[] | undefined }): Promise<RatingSummary>;
  update(id: string, data: UpdateOf<AvisEntity>): Promise<AvisEntity | null>;
  delete(id: string): Promise<boolean>;
  /** Admin moderation queue, with shop and customer names. */
  findForModeration(query: AdminAvisListQueryInput): Promise<PaginatedResult<AvisWithContext>>;
  findWithContext(id: string): Promise<AvisWithContext | null>;
  /** Every review of a shop for its owner, removed ones included. */
  findForShop(shopId: string, query: OwnerAvisListQueryInput): Promise<PaginatedResult<AvisWithContext>>;
}

/** Review + where it was left and by whom (AdminAvisResponse). */
export type AvisWithContext = AvisEntity & {
  shopId: string;
  shopName: string;
  serviceName: string;
  customerName: string;
};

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

// ── Owner Profile Repository ──

export interface OwnerWithProfile {
  user: UserEntity;
  profile: OwnerProfileEntity;
  shopsCount: number;
}

export interface IOwnerProfileRepo {
  create(profile: NewOwnerProfile): Promise<OwnerProfileEntity>;
  findByUserId(userId: string): Promise<OwnerProfileEntity | null>;
  update(userId: string, data: Omit<UpdateOf<OwnerProfileEntity>, 'userId'>): Promise<OwnerProfileEntity | null>;
  /** Admin console: owners with their account and number of shops. */
  findAllWithUser(query: AdminOwnerListQueryInput): Promise<PaginatedResult<OwnerWithProfile>>;
  findWithUser(userId: string): Promise<OwnerWithProfile | null>;
}

// ── Subscription Repository ──

/** Subscription + owner identity (AdminSubscriptionResponse). */
export type SubscriptionWithOwner = SubscriptionEntity & {
  ownerName: string;
  ownerEmail: string;
};

export interface ISubscriptionRepo {
  create(subscription: NewSubscription): Promise<SubscriptionEntity>;
  findById(id: string): Promise<SubscriptionEntity | null>;
  findByOwnerId(ownerId: string): Promise<SubscriptionEntity | null>;
  /** Webhooks identify the subscription by the provider's ID. */
  findByProviderSubscriptionId(providerSubscriptionId: string): Promise<SubscriptionEntity | null>;
  update(id: string, data: UpdateOf<SubscriptionEntity>): Promise<SubscriptionEntity | null>;
  findAll(query: AdminSubscriptionListQueryInput): Promise<PaginatedResult<SubscriptionWithOwner>>;
  countByStatus(): Promise<Record<SubscriptionStatus, number>>;
}

// ── Shop Settings Repository ──

export interface IShopSettingsRepo {
  findByShopId(shopId: string): Promise<ShopSettingsEntity | null>;
  /** Returns the row, creating it with the DB defaults when the shop has none yet. */
  findOrCreate(shopId: string): Promise<ShopSettingsEntity>;
  update(shopId: string, data: Omit<UpdateOf<ShopSettingsEntity>, 'shopId'>): Promise<ShopSettingsEntity | null>;
}

// ── Shop Closure Repository ──

export interface IShopClosureRepo {
  create(closure: NewShopClosure): Promise<ShopClosureEntity>;
  findById(id: string): Promise<ShopClosureEntity | null>;
  /** Closures overlapping [from, to] (both optional, inclusive dates). */
  findByShopId(shopId: string, query?: ShopClosureListQueryInput): Promise<ShopClosureEntity[]>;
  /** The closure covering `date` (YYYY-MM-DD), if the shop is closed that day. */
  findCovering(shopId: string, date: string): Promise<ShopClosureEntity | null>;
  update(id: string, data: UpdateOf<ShopClosureEntity>): Promise<ShopClosureEntity | null>;
  delete(id: string): Promise<boolean>;
}

// ── Staff Member Repository ──

export interface IStaffMemberRepo {
  create(member: NewStaffMember): Promise<StaffMemberEntity>;
  findById(id: string): Promise<StaffMemberEntity | null>;
  findByShopId(shopId: string, query?: StaffMemberListQueryInput): Promise<StaffMemberEntity[]>;
  findByShopAndUser(shopId: string, userId: string): Promise<StaffMemberEntity | null>;
  /** Teams the user belongs to (one row per shop). */
  findByUserId(userId: string): Promise<StaffMemberEntity[]>;
  update(id: string, data: UpdateOf<StaffMemberEntity>): Promise<StaffMemberEntity | null>;
  delete(id: string): Promise<boolean>;
}

// ── Staff Invitation Repository ──

export interface IStaffInvitationRepo {
  create(invitation: NewStaffInvitation): Promise<StaffInvitationEntity>;
  findById(id: string): Promise<StaffInvitationEntity | null>;
  findByShopId(shopId: string): Promise<StaffInvitationEntity[]>;
  /** Not accepted and not expired. */
  findValidByHash(tokenHash: string): Promise<StaffInvitationEntity | null>;
  /** Pending invitation of that email to that shop (to avoid duplicates). */
  findPendingByEmail(shopId: string, email: string): Promise<StaffInvitationEntity | null>;
  markAccepted(id: string): Promise<void>;
  delete(id: string): Promise<boolean>;
}

// ── Service Staff Repository ──

export interface IServiceStaffRepo {
  findStaffIds(serviceId: string): Promise<string[]>;
  findServiceIds(staffId: string): Promise<string[]>;
  /** staffId → serviceIds, for listing a whole team at once. */
  findServiceIdsByStaff(staffIds: string[]): Promise<Map<string, string[]>>;
  /** Replace every link of the service (empty array = none). */
  replaceForService(serviceId: string, staffIds: string[]): Promise<void>;
  /** Replace every link of the professional (empty array = none). */
  replaceForStaff(staffId: string, serviceIds: string[]): Promise<void>;
}

// ── Shop Client Note Repository ──

export interface IShopClientNoteRepo {
  find(shopId: string, userId: string): Promise<ShopClientNoteEntity | null>;
  /** userId → note, for a page of clients. */
  findForUsers(shopId: string, userIds: string[]): Promise<Map<string, string>>;
  upsert(shopId: string, userId: string, note: string): Promise<ShopClientNoteEntity>;
  delete(shopId: string, userId: string): Promise<boolean>;
}

// ── Payment Repository ──

export interface PaymentSummary {
  total: number;
  count: number;
  byMethod: Record<PaymentMethod, number>;
  byStaff: { staffId: string | null; name: string | null; total: number; count: number }[];
}

export interface IPaymentRepo {
  create(payment: NewPayment): Promise<PaymentEntity>;
  findById(id: string): Promise<PaymentEntity | null>;
  findByBookingId(bookingId: string): Promise<PaymentEntity | null>;
  findByShopId(shopId: string, query: PaymentListQueryInput): Promise<PaginatedResult<PaymentEntity>>;
  update(id: string, data: UpdateOf<PaymentEntity>): Promise<PaymentEntity | null>;
  delete(id: string): Promise<boolean>;
  /** Totals of payments made in [from, to[. */
  summary(shopId: string, from: Date, to: Date): Promise<PaymentSummary>;
  /** Revenue of several shops in [from, to[ (owner dashboard). */
  totalForShops(shopIds: string[], from: Date, to: Date): Promise<number>;
}

// ── Slot Alert Repository ──

export interface ISlotAlertRepo {
  create(alert: NewSlotAlert): Promise<SlotAlertEntity>;
  findById(id: string): Promise<SlotAlertEntity | null>;
  findByUserId(userId: string, query?: SlotAlertListQueryInput): Promise<SlotAlertEntity[]>;
  /** Active alerts covering `date` for that shop or that service (a slot was released). */
  findMatching(shopId: string, serviceId: string, date: string): Promise<SlotAlertEntity[]>;
  markNotified(ids: string[]): Promise<void>;
  update(id: string, data: UpdateOf<SlotAlertEntity>): Promise<SlotAlertEntity | null>;
  delete(id: string): Promise<boolean>;
}

// ── Push Token Repository ──

export interface IPushTokenRepo {
  /** Upsert on `token`: a device that changes account moves to the new user. */
  upsert(userId: string, token: string, platform: DevicePlatform): Promise<PushTokenEntity>;
  findByUserIds(userIds: string[]): Promise<PushTokenEntity[]>;
  deleteToken(userId: string, token: string): Promise<boolean>;
  /** Drop tokens the push provider reported as invalid. */
  deleteTokens(tokens: string[]): Promise<void>;
}

// ── Notification Preference Repository ──

export interface INotificationPreferenceRepo {
  /** Stored rows only; channels without a row are enabled. */
  findByUserId(userId: string): Promise<NotificationPreferenceEntity[]>;
  upsertMany(userId: string, preferences: { channel: NotificationChannel; enabled: boolean }[]): Promise<NotificationPreferenceEntity[]>;
  isEnabled(userId: string, channel: NotificationChannel): Promise<boolean>;
}

// ── Admin Session Repository ──

export type AdminSessionWithAdmin = AdminSessionEntity & { adminName: string; adminEmail: string };

export interface IAdminSessionRepo {
  create(session: NewAdminSession): Promise<AdminSessionEntity>;
  findById(id: string): Promise<AdminSessionEntity | null>;
  /** Not revoked and not expired. */
  findValidByHash(tokenHash: string): Promise<AdminSessionEntity | null>;
  findActiveByAdminId(adminId: string): Promise<AdminSessionEntity[]>;
  /** Open sessions of every admin, with who they belong to (super admin). */
  findAllActive(): Promise<AdminSessionWithAdmin[]>;
  /** Close a session, whoever it belongs to (super admin). Its owner, or null if there was none. */
  revokeAny(id: string): Promise<string | null>;
  touch(id: string): Promise<void>;
  revoke(adminId: string, id: string): Promise<boolean>;
  /** Revoke every active session of the admin except `keepId`. Returns how many. */
  revokeAllExcept(adminId: string, keepId: string | null): Promise<number>;
}

// ── Audit Log Repository ──

/** Log row + "First Last" of the admin (null once deleted). */
export type AuditLogWithAdmin = AuditLogEntity & { adminName: string | null };

export interface IAuditLogRepo {
  create(log: NewAuditLog): Promise<AuditLogEntity>;
  findAll(query: AuditLogListQueryInput): Promise<PaginatedResult<AuditLogWithAdmin>>;
}

// ── Platform Settings Repository ──

export interface IPlatformSettingsRepo {
  /** The single row (created by the seed). */
  find(): Promise<PlatformSettingsEntity | null>;
  update(data: UpdateOf<PlatformSettingsEntity>): Promise<PlatformSettingsEntity | null>;
}
