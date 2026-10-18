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
}

export default fp(repositoriesPlugin, { name: 'repositories' });
