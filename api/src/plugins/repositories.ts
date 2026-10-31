import type { FastifyInstance } from 'fastify';
import fp from 'fastify-plugin';
import { db } from '../db/index.js';
import { PgUserRepo } from '../repositories/postgres/user.repo.js';
import { PgAdminRepo } from '../repositories/postgres/admin.repo.js';
import { PgRoleRepo } from '../repositories/postgres/role.repo.js';
import { PgCategorieRepo } from '../repositories/postgres/categorie.repo.js';
import { PgShopRepo } from '../repositories/postgres/shop.repo.js';
import { PgShopPhotoRepo } from '../repositories/postgres/shop-photo.repo.js';
import { PgServiceRepo } from '../repositories/postgres/service.repo.js';
import { PgServicePhotoRepo } from '../repositories/postgres/service-photo.repo.js';
import { PgAvailabilityRepo } from '../repositories/postgres/availability.repo.js';
import { PgBookingRepo } from '../repositories/postgres/booking.repo.js';
import { PgAvisRepo } from '../repositories/postgres/avis.repo.js';
import { PgFavorisRepo } from '../repositories/postgres/favoris.repo.js';
import { PgNotificationRepo } from '../repositories/postgres/notification.repo.js';
import { PgOwnerProfileRepo } from '../repositories/postgres/owner-profile.repo.js';
import { PgSubscriptionRepo } from '../repositories/postgres/subscription.repo.js';
import { PgShopSettingsRepo } from '../repositories/postgres/shop-settings.repo.js';
import { PgShopClosureRepo } from '../repositories/postgres/shop-closure.repo.js';
import { PgStaffMemberRepo } from '../repositories/postgres/staff-member.repo.js';
import { PgStaffInvitationRepo } from '../repositories/postgres/staff-invitation.repo.js';
import { PgServiceStaffRepo } from '../repositories/postgres/service-staff.repo.js';
import { PgShopClientNoteRepo } from '../repositories/postgres/shop-client-note.repo.js';
import { PgPaymentRepo } from '../repositories/postgres/payment.repo.js';
import { PgSlotAlertRepo } from '../repositories/postgres/slot-alert.repo.js';
import { PgPushTokenRepo } from '../repositories/postgres/push-token.repo.js';
import { PgNotificationPreferenceRepo } from '../repositories/postgres/notification-preference.repo.js';
import { PgAdminSessionRepo } from '../repositories/postgres/admin-session.repo.js';
import { PgAuditLogRepo } from '../repositories/postgres/audit-log.repo.js';
import { PgPlatformSettingsRepo } from '../repositories/postgres/platform-settings.repo.js';
import type {
  IUserRepo,
  IUserRefreshSessionRepo,
  IAdminRepo,
  IAdminTokenRepo,
  IOtpRepo,
  IRoleRepo,
  ICategorieRepo,
  IShopRepo,
  IShopPhotoRepo,
  IServiceRepo,
  IServicePhotoRepo,
  IAvailabilityRepo,
  IBookingRepo,
  IAvisRepo,
  IFavorisRepo,
  INotificationRepo,
  IOwnerProfileRepo,
  ISubscriptionRepo,
  IShopSettingsRepo,
  IShopClosureRepo,
  IStaffMemberRepo,
  IStaffInvitationRepo,
  IServiceStaffRepo,
  IShopClientNoteRepo,
  IPaymentRepo,
  ISlotAlertRepo,
  IPushTokenRepo,
  INotificationPreferenceRepo,
  IAdminSessionRepo,
  IAuditLogRepo,
  IPlatformSettingsRepo,
} from '../repositories/interfaces.js';
import { PgUserRefreshSessionRepo } from '../repositories/postgres/user-refresh-session.repo.js';
import { PgOtpRepo } from '../repositories/postgres/otp.repo.js';
import { PgAdminTokenRepo } from '../repositories/postgres/admin-token.repo.js';

declare module 'fastify' {
  interface FastifyInstance {
    userRepo: IUserRepo;
    userRefreshSessionRepo: IUserRefreshSessionRepo;
    adminRepo: IAdminRepo;
    adminTokenRepo: IAdminTokenRepo;
    otpRepo: IOtpRepo;
    roleRepo: IRoleRepo;
    categorieRepo: ICategorieRepo;
    shopRepo: IShopRepo;
    shopPhotoRepo: IShopPhotoRepo;
    serviceRepo: IServiceRepo;
    servicePhotoRepo: IServicePhotoRepo;
    availabilityRepo: IAvailabilityRepo;
    bookingRepo: IBookingRepo;
    avisRepo: IAvisRepo;
    favorisRepo: IFavorisRepo;
    notificationRepo: INotificationRepo;
    ownerProfileRepo: IOwnerProfileRepo;
    subscriptionRepo: ISubscriptionRepo;
    shopSettingsRepo: IShopSettingsRepo;
    shopClosureRepo: IShopClosureRepo;
    staffMemberRepo: IStaffMemberRepo;
    staffInvitationRepo: IStaffInvitationRepo;
    serviceStaffRepo: IServiceStaffRepo;
    shopClientNoteRepo: IShopClientNoteRepo;
    paymentRepo: IPaymentRepo;
    slotAlertRepo: ISlotAlertRepo;
    pushTokenRepo: IPushTokenRepo;
    notificationPreferenceRepo: INotificationPreferenceRepo;
    adminSessionRepo: IAdminSessionRepo;
    auditLogRepo: IAuditLogRepo;
    platformSettingsRepo: IPlatformSettingsRepo;
  }
}

async function repositoriesPlugin(fastify: FastifyInstance) {
  fastify.decorate('userRepo', new PgUserRepo(db));
  fastify.decorate('userRefreshSessionRepo', new PgUserRefreshSessionRepo(db));
  fastify.decorate('adminRepo', new PgAdminRepo(db));
  fastify.decorate('adminTokenRepo', new PgAdminTokenRepo(db));
  fastify.decorate('otpRepo', new PgOtpRepo(db));
  fastify.decorate('roleRepo', new PgRoleRepo(db));
  fastify.decorate('categorieRepo', new PgCategorieRepo(db));
  fastify.decorate('shopRepo', new PgShopRepo(db));
  fastify.decorate('shopPhotoRepo', new PgShopPhotoRepo(db));
  fastify.decorate('serviceRepo', new PgServiceRepo(db));
  fastify.decorate('servicePhotoRepo', new PgServicePhotoRepo(db));
  fastify.decorate('availabilityRepo', new PgAvailabilityRepo(db));
  fastify.decorate('bookingRepo', new PgBookingRepo(db));
  fastify.decorate('avisRepo', new PgAvisRepo(db));
  fastify.decorate('favorisRepo', new PgFavorisRepo(db));
  fastify.decorate('notificationRepo', new PgNotificationRepo(db));
  fastify.decorate('ownerProfileRepo', new PgOwnerProfileRepo(db));
  fastify.decorate('subscriptionRepo', new PgSubscriptionRepo(db));
  fastify.decorate('shopSettingsRepo', new PgShopSettingsRepo(db));
  fastify.decorate('shopClosureRepo', new PgShopClosureRepo(db));
  fastify.decorate('staffMemberRepo', new PgStaffMemberRepo(db));
  fastify.decorate('staffInvitationRepo', new PgStaffInvitationRepo(db));
  fastify.decorate('serviceStaffRepo', new PgServiceStaffRepo(db));
  fastify.decorate('shopClientNoteRepo', new PgShopClientNoteRepo(db));
  fastify.decorate('paymentRepo', new PgPaymentRepo(db));
  fastify.decorate('slotAlertRepo', new PgSlotAlertRepo(db));
  fastify.decorate('pushTokenRepo', new PgPushTokenRepo(db));
  fastify.decorate('notificationPreferenceRepo', new PgNotificationPreferenceRepo(db));
  fastify.decorate('adminSessionRepo', new PgAdminSessionRepo(db));
  fastify.decorate('auditLogRepo', new PgAuditLogRepo(db));
  fastify.decorate('platformSettingsRepo', new PgPlatformSettingsRepo(db));
}

export default fp(repositoriesPlugin, { name: 'repositories' });
