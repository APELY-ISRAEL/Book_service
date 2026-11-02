import { sql } from 'drizzle-orm';
import { pgTable, uuid, text, timestamp, boolean, integer, numeric, date, time, index, uniqueIndex, pgEnum, jsonb, primaryKey, check } from 'drizzle-orm/pg-core';

// ── Enums ──

export const adminRoleEnum = pgEnum('admin_role', ['super_admin', 'admin']);
export const adminTokenPurposeEnum = pgEnum('admin_token_purpose', ['activation', 'password_reset']);
export const otpPurposeEnum = pgEnum('otp_purpose', ['register', 'forgot_password']);
export const dayOfWeekEnum = pgEnum('day_of_week', ['MONDAY', 'TUESDAY', 'WEDNESDAY', 'THURSDAY', 'FRIDAY', 'SATURDAY', 'SUNDAY']);
export const bookingStatusEnum = pgEnum('booking_status', ['PENDING', 'ACCEPTED', 'REJECTED', 'CANCELLED', 'COMPLETED']);
export const shopStatusEnum = pgEnum('shop_status', ['pending', 'active', 'suspended']);
export const onboardingStepEnum = pgEnum('onboarding_step', ['company', 'shop', 'hours', 'services', 'plan', 'done']);
export const staffRoleEnum = pgEnum('staff_role', ['owner', 'manager', 'staff']);
export const notificationTypeEnum = pgEnum('notification_type', [
  'general',
  'booking_created',
  'booking_confirmed',
  'booking_rejected',
  'booking_cancelled',
  'booking_reminder',
  'slot_released',
  'subscription',
]);
export const notificationChannelEnum = pgEnum('notification_channel', ['push', 'sms', 'email', 'waitlist']);
export const devicePlatformEnum = pgEnum('device_platform', ['ios', 'android']);
export const subscriptionPlanEnum = pgEnum('subscription_plan', ['essentiel', 'pro', 'reseau']);
export const subscriptionStatusEnum = pgEnum('subscription_status', ['trial', 'active', 'past_due', 'canceled']);
export const paymentProviderEnum = pgEnum('payment_provider', ['stripe', 'fedapay']);
export const paymentMethodEnum = pgEnum('payment_method', ['cash', 'card', 'mobile', 'transfer']);
export const paymentSourceEnum = pgEnum('payment_source', ['reservation', 'walk-in']);
export const moderationStatusEnum = pgEnum('moderation_status', ['reported', 'kept', 'removed']);

// ── Admins (équipe de la plateforme) ──

export const admins = pgTable('admins', {
  id: uuid('id').primaryKey().defaultRandom(),
  email: text('email').notNull().unique(),
  phoneNumber: text('phone_number').unique(),
  passwordHash: text('password_hash').notNull(),
  firstName: text('first_name').notNull(),
  lastName: text('last_name').notNull(),
  role: adminRoleEnum('role').notNull().default('admin'),
  isActive: boolean('is_active').notNull().default(true),
  avatarKey: text('avatar_key'),
  // Double authentification (TOTP, ex. Google Authenticator).
  twoFactorEnabled: boolean('two_factor_enabled').notNull().default(false),
  twoFactorSecret: text('two_factor_secret'),
  createdAt: timestamp('created_at', { withTimezone: true }).defaultNow().notNull(),
  updatedAt: timestamp('updated_at', { withTimezone: true }).defaultNow().notNull(),
});

// ── Admin Tokens (activation & password reset) ──
// Single-use, expiring tokens. The raw token is emailed to the admin; only its
// SHA-256 hash is stored here.

export const adminTokens = pgTable('admin_tokens', {
  id: uuid('id').primaryKey().defaultRandom(),
  adminId: uuid('admin_id').notNull().references(() => admins.id, { onDelete: 'cascade' }),
  tokenHash: text('token_hash').notNull(),
  purpose: adminTokenPurposeEnum('purpose').notNull(),
  expiresAt: timestamp('expires_at', { withTimezone: true }).notNull(),
  usedAt: timestamp('used_at', { withTimezone: true }),
  createdAt: timestamp('created_at', { withTimezone: true }).defaultNow().notNull(),
});

// ── Sessions admin ──
// La liste « Sessions ouvertes » de la console ; seul le hash du jeton est stocké.

export const adminSessions = pgTable(
  'admin_sessions',
  {
    id: uuid('id').primaryKey().defaultRandom(),
    adminId: uuid('admin_id').notNull().references(() => admins.id, { onDelete: 'cascade' }),
    tokenHash: text('token_hash').notNull().unique(),
    device: text('device').notNull(),
    ip: text('ip').notNull(),
    place: text('place'),
    lastSeenAt: timestamp('last_seen_at', { withTimezone: true }).defaultNow().notNull(),
    expiresAt: timestamp('expires_at', { withTimezone: true }).notNull(),
    revokedAt: timestamp('revoked_at', { withTimezone: true }),
    createdAt: timestamp('created_at', { withTimezone: true }).defaultNow().notNull(),
  },
  (table) => [
    index('admin_sessions_admin_id_idx').on(table.adminId),
  ],
);

// ── Journal d'activité ──
// Une ligne par action d'un admin (ex. `shop.suspend`), pour « Activité récente ».

export const auditLogs = pgTable(
  'audit_logs',
  {
    id: uuid('id').primaryKey().defaultRandom(),
    adminId: uuid('admin_id').references(() => admins.id, { onDelete: 'set null' }),
    action: text('action').notNull(),
    targetType: text('target_type').notNull(),
    targetId: uuid('target_id'),
    details: jsonb('details').$type<Record<string, unknown>>().notNull().default({}),
    createdAt: timestamp('created_at', { withTimezone: true }).defaultNow().notNull(),
  },
  (table) => [
    index('audit_logs_created_at_idx').on(table.createdAt),
    index('audit_logs_target_idx').on(table.targetType, table.targetId),
  ],
);

// ── Paramètres de la plateforme ──
// Une seule ligne, modifiée depuis la console admin.

export const platformSettings = pgTable('platform_settings', {
  id: uuid('id').primaryKey().defaultRandom(),
  name: text('name').notNull(),
  supportEmail: text('support_email').notNull(),
  timezone: text('timezone').notNull().default('Europe/Paris'),
  language: text('language').notNull().default('fr'),
  maintenance: boolean('maintenance').notNull().default(false),
  updatedAt: timestamp('updated_at', { withTimezone: true }).defaultNow().notNull(),
});

// ── Roles ──
export const roleNameEnum = pgEnum('role_name', [
  'CLIENT',
  'PROPRIETAIRE',
]);

export const roles = pgTable('roles', {
  id: uuid('id').primaryKey().defaultRandom(),
  name: roleNameEnum('name').notNull().unique(),
  createdAt: timestamp('created_at', { withTimezone: true }).defaultNow().notNull(),
});

// ── Utilisateurs ──
// Clients et propriétaires ; le rôle fait la différence.

export const users = pgTable(
  'users',
  {
    id: uuid('id').primaryKey().defaultRandom(),
    roleId: uuid('role_id').notNull().references(() => roles.id, { onDelete: 'restrict' }),
    firstName: text('first_name').notNull(),
    lastName: text('last_name').notNull(),
    email: text('email').notNull().unique(),
    phone: text('phone').unique(),
    passwordHash: text('password_hash').notNull(),
    isActive: boolean('is_active').notNull().default(false),
    // Set when an admin or the owner deactivates the account: it can't come back with an activation code.
    deactivatedAt: timestamp('deactivated_at', { withTimezone: true }),
    avatarKey: text('avatar_key'),
    // Ville affichée dans « Autour de vous » (mobile).
    city: text('city'),
    createdAt: timestamp('created_at', { withTimezone: true }).defaultNow().notNull(),
    updatedAt: timestamp('updated_at', { withTimezone: true }).defaultNow().notNull(),
  },
  (table) => [
    index('users_role_id_idx').on(table.roleId),
  ],
);

// ── Profils propriétaires ──
// Ce qu'un client n'a pas : entreprise, facturation, avancement de l'inscription.
// Créé en même temps que le compte PROPRIETAIRE.

export const ownerProfiles = pgTable(
  'owner_profiles',
  {
    userId: uuid('user_id').primaryKey().references(() => users.id, { onDelete: 'cascade' }),
    companyName: text('company_name'),
    // SIRET en France, NIF au Togo…
    taxId: text('tax_id'),
    billingAddress: text('billing_address'),
    billingEmail: text('billing_email'),
    onboardingStep: onboardingStepEnum('onboarding_step').notNull().default('company'),
    onboardedAt: timestamp('onboarded_at', { withTimezone: true }),
    createdAt: timestamp('created_at', { withTimezone: true }).defaultNow().notNull(),
    updatedAt: timestamp('updated_at', { withTimezone: true }).defaultNow().notNull(),
  },
  (table) => [
    index('owner_profiles_onboarding_idx').on(table.onboardingStep),
  ],
);

export const otpCodes = pgTable('otp_codes', {
  id: uuid('id').primaryKey().defaultRandom(),
  userId: uuid('user_id').notNull().references(() => users.id, { onDelete: 'cascade' }),
  code: text('code').notNull(),
  purpose: otpPurposeEnum('purpose').notNull(),
  expiresAt: timestamp('expires_at', { withTimezone: true }).notNull(),
  used: boolean('used').notNull().default(false),
  createdAt: timestamp('created_at', { withTimezone: true }).defaultNow().notNull(),
});

// ── Sessions Refresh ──

export const sessionsRefresh = pgTable('sessions_refresh', {
  id: uuid('id').primaryKey().defaultRandom(),
  userId: uuid('user_id').notNull().references(() => users.id, { onDelete: 'cascade' }),
  familyId: uuid('family_id').notNull(),
  tokenHash: text('token_hash').notNull().unique(),
  expiresAt: timestamp('expires_at', { withTimezone: true }).notNull(),
  revokedAt: timestamp('revoked_at', { withTimezone: true }),
  replacedBySessionId: uuid('replaced_by_session_id'),
  createdAt: timestamp('created_at', { withTimezone: true }).defaultNow().notNull(),
});

// ── Push tokens ──
// Un appareil (téléphone) par ligne, pour envoyer les notifications push.

export const pushTokens = pgTable(
  'push_tokens',
  {
    id: uuid('id').primaryKey().defaultRandom(),
    userId: uuid('user_id').notNull().references(() => users.id, { onDelete: 'cascade' }),
    token: text('token').notNull().unique(),
    platform: devicePlatformEnum('platform').notNull(),
    lastUsedAt: timestamp('last_used_at', { withTimezone: true }).defaultNow().notNull(),
    createdAt: timestamp('created_at', { withTimezone: true }).defaultNow().notNull(),
  },
  (table) => [
    index('push_tokens_user_id_idx').on(table.userId),
  ],
);

// ── Préférences de notifications ──
// Une ligne par canal ; un canal absent est considéré comme activé.

export const notificationPreferences = pgTable(
  'notification_preferences',
  {
    userId: uuid('user_id').notNull().references(() => users.id, { onDelete: 'cascade' }),
    channel: notificationChannelEnum('channel').notNull(),
    enabled: boolean('enabled').notNull().default(true),
    updatedAt: timestamp('updated_at', { withTimezone: true }).defaultNow().notNull(),
  },
  (table) => [
    primaryKey({ columns: [table.userId, table.channel] }),
  ],
);

// ── Categories ──

export const categories = pgTable('categories', {
  id: uuid('id').primaryKey().defaultRandom(),
  name: text('name').notNull().unique(),
  description: text('description'),
  createdAt: timestamp('created_at', { withTimezone: true }).defaultNow().notNull(),
});

// ── Boutiques ──


export const shops = pgTable(
  'shops',
  {
    id: uuid('id').primaryKey().defaultRandom(),
    ownerId: uuid('owner_id').notNull().references(() => users.id, { onDelete: 'restrict' }),
    categoryId: uuid('category_id').notNull().references(() => categories.id, { onDelete: 'restrict' }),
    name: text('name').notNull(),
    description: text('description'),
    address: text('address').notNull(),
    postalCode: text('postal_code').notNull(),
    ville: text('ville').notNull(),
    pays: text('country').notNull().default('France'),
    latitude: numeric('latitude', {precision: 10,scale: 7,mode: 'number',}),
    longitude: numeric('longitude', {precision: 10,scale: 7,mode: 'number',}),
    phone: text('phone'),
    // `pending` tant que la plateforme n'a pas validé l'établissement.
    status: shopStatusEnum('status').notNull().default('pending'),
    // Désactivé, les clients ne peuvent plus réserver dans l'application.
    isOnlineBookingEnabled: boolean('is_online_booking_enabled').notNull().default(true),
    // Badge « vérifié » affiché dans l'application.
    isVerified: boolean('is_verified').notNull().default(false),
    createdAt: timestamp('created_at', { withTimezone: true,}).defaultNow().notNull(),
    updatedAt: timestamp('updated_at', {withTimezone: true,}).defaultNow().notNull(),},
  (table) => [
    index('shops_owner_id_idx').on(table.ownerId),
    index('shops_category_id_idx').on(table.categoryId),
    index('shops_ville_idx').on(table.ville),
    index('shops_status_idx').on(table.status),
  ],
);

// ── Paramètres de l'établissement ──
// Une ligne par établissement (page Paramètres du propriétaire).

export const shopSettings = pgTable('shop_settings', {
  shopId: uuid('shop_id').primaryKey().references(() => shops.id, { onDelete: 'cascade' }),
  // Réservation
  cancellationDelayHours: integer('cancellation_delay_hours').notNull().default(24),
  minNoticeHours: integer('min_notice_hours').notNull().default(2),
  bookingHorizonDays: integer('booking_horizon_days').notNull().default(60),
  autoConfirm: boolean('auto_confirm').notNull().default(true),
  payOnSite: boolean('pay_on_site').notNull().default(true),
  // Rappels
  reminderDayBefore: boolean('reminder_day_before').notNull().default(true),
  reminderTime: time('reminder_time').notNull().default('18:00'),
  reminderSms: boolean('reminder_sms').notNull().default(false),
  // Notifications du propriétaire : { newBooking: { app, email }, cancellation: { … }, … }
  ownerNotifications: jsonb('owner_notifications').$type<Record<string, { app: boolean; email: boolean }>>().notNull().default({}),
  // Comptabilité
  currency: text('currency').notNull().default('EUR'),
  paymentMethods: paymentMethodEnum('payment_methods').array().notNull().default(['cash', 'card']),
  autoClose: boolean('auto_close').notNull().default(false),
  closeAt: time('close_at').notNull().default('20:00'),
  updatedAt: timestamp('updated_at', { withTimezone: true }).defaultNow().notNull(),
});

// ── Fermetures ──
// Période où l'établissement est fermé (congés, fêtes…).

export const shopClosures = pgTable(
  'shop_closures',
  {
    id: uuid('id').primaryKey().defaultRandom(),
    shopId: uuid('shop_id').notNull().references(() => shops.id, { onDelete: 'cascade' }),
    fromDate: date('from_date').notNull(),
    toDate: date('to_date').notNull(),
    reason: text('reason'),
    createdAt: timestamp('created_at', { withTimezone: true }).defaultNow().notNull(),
  },
  (table) => [
    index('shop_closures_shop_dates_idx').on(table.shopId, table.fromDate, table.toDate),
    check('shop_closures_dates_check', sql`${table.toDate} >= ${table.fromDate}`),
  ],
);

// ── Abonnements ──
// Abonnement du propriétaire à la plateforme : il couvre tous ses établissements.

export const subscriptions = pgTable(
  'subscriptions',
  {
    id: uuid('id').primaryKey().defaultRandom(),
    ownerId: uuid('owner_id').notNull().unique().references(() => ownerProfiles.userId, { onDelete: 'cascade' }),
    plan: subscriptionPlanEnum('plan').notNull(),
    status: subscriptionStatusEnum('status').notNull().default('trial'),
    trialEndsAt: timestamp('trial_ends_at', { withTimezone: true }),
    currentPeriodEnd: timestamp('current_period_end', { withTimezone: true }),
    provider: paymentProviderEnum('provider'),
    providerCustomerId: text('provider_customer_id'),
    providerSubscriptionId: text('provider_subscription_id').unique(),
    createdAt: timestamp('created_at', { withTimezone: true }).defaultNow().notNull(),
    updatedAt: timestamp('updated_at', { withTimezone: true }).defaultNow().notNull(),
  },
  (table) => [
    index('subscriptions_status_idx').on(table.status),
  ],
);

// ── Équipe ──
// `userId` est rempli quand le professionnel a un compte (invitation acceptée).

export const staffMembers = pgTable(
  'staff_members',
  {
    id: uuid('id').primaryKey().defaultRandom(),
    shopId: uuid('shop_id').notNull().references(() => shops.id, { onDelete: 'cascade' }),
    userId: uuid('user_id').references(() => users.id, { onDelete: 'set null' }),
    name: text('name').notNull(),
    email: text('email'),
    role: staffRoleEnum('role').notNull().default('staff'),
    // Couleur du professionnel dans l'agenda, ex. `#0B8A78`.
    color: text('color').notNull(),
    isActive: boolean('is_active').notNull().default(true),
    createdAt: timestamp('created_at', { withTimezone: true }).defaultNow().notNull(),
  },
  (table) => [
    index('staff_members_shop_id_idx').on(table.shopId),
    uniqueIndex('staff_members_shop_user_idx').on(table.shopId, table.userId),
  ],
);

// ── Invitations d'équipe ──
// Même principe que `admin_tokens` : seul le hash du jeton est stocké.

export const staffInvitations = pgTable(
  'staff_invitations',
  {
    id: uuid('id').primaryKey().defaultRandom(),
    shopId: uuid('shop_id').notNull().references(() => shops.id, { onDelete: 'cascade' }),
    email: text('email').notNull(),
    role: staffRoleEnum('role').notNull().default('staff'),
    tokenHash: text('token_hash').notNull().unique(),
    expiresAt: timestamp('expires_at', { withTimezone: true }).notNull(),
    acceptedAt: timestamp('accepted_at', { withTimezone: true }),
    createdAt: timestamp('created_at', { withTimezone: true }).defaultNow().notNull(),
  },
  (table) => [
    index('staff_invitations_shop_id_idx').on(table.shopId),
  ],
);

// ── Notes clients ──
// Note privée d'un établissement sur un client.

export const shopClientNotes = pgTable(
  'shop_client_notes',
  {
    shopId: uuid('shop_id').notNull().references(() => shops.id, { onDelete: 'cascade' }),
    userId: uuid('user_id').notNull().references(() => users.id, { onDelete: 'cascade' }),
    note: text('note').notNull(),
    updatedAt: timestamp('updated_at', { withTimezone: true }).defaultNow().notNull(),
  },
  (table) => [
    primaryKey({ columns: [table.shopId, table.userId] }),
  ],
);

// ── Services ──

export const services = pgTable(
  'services',
  {
    id: uuid('id').primaryKey().defaultRandom(),
    shopId: uuid('shop_id').notNull().references(() => shops.id, { onDelete: 'cascade' }),
    name: text('name').notNull(),
    description: text('description'),
    price: numeric('price', { precision: 10, scale: 2, mode: 'number' }).notNull(),
    durationMinutes: integer('duration_minutes').notNull(),
    isActive: boolean('is_active').notNull().default(true),
    createdAt: timestamp('created_at', { withTimezone: true }).defaultNow().notNull(),
    updatedAt: timestamp('updated_at', { withTimezone: true }).defaultNow().notNull(),
  },
  (table) => [
    index('services_shop_id_idx').on(table.shopId),
    index('services_active_idx').on(table.isActive),
  ],
);

// ── Prestations par professionnel ──

export const serviceStaff = pgTable(
  'service_staff',
  {
    serviceId: uuid('service_id').notNull().references(() => services.id, { onDelete: 'cascade' }),
    staffId: uuid('staff_id').notNull().references(() => staffMembers.id, { onDelete: 'cascade' }),
  },
  (table) => [
    primaryKey({ columns: [table.serviceId, table.staffId] }),
    index('service_staff_staff_id_idx').on(table.staffId),
  ],
);

// ── Disponibilites ──
// `specificDate` permet de définir une disponibilité pour une date précise.
// `staffId` null = horaires de tout l'établissement.

export const availabilitys = pgTable(
  'availabilitys',
  {
    id: uuid('id').primaryKey().defaultRandom(),
    shopId: uuid('shop_id').notNull().references(() => shops.id, { onDelete: 'cascade' }),
    staffId: uuid('staff_id').references(() => staffMembers.id, { onDelete: 'cascade' }),
    dayOfWeek: dayOfWeekEnum('day_of_week').notNull(),
    startTime: time('start_time').notNull(),
    endTime: time('end_time').notNull(),
    specificDate: date('specific_date'),
    isActive: boolean('is_active').notNull().default(true),
    createdAt: timestamp('created_at', { withTimezone: true }).defaultNow().notNull(),
  },
  (table) => [
    index('availabilitys_shop_id_idx').on(table.shopId),
    index('availabilitys_staff_id_idx').on(table.staffId),
    index('availabilitys_day_idx').on(table.dayOfWeek),
    index('availabilitys_specific_date_idx').on(table.specificDate),
  ],
);

// ── Reservations ──
// `priceAtBooking` : prix conservé au moment de la réservation.
// `staffId` null = sans préférence, le premier professionnel disponible.

export const bookings = pgTable(
  'bookings',
  {
    id: uuid('id').primaryKey().defaultRandom(),
    customerId: uuid('customer_id').notNull().references(() => users.id, { onDelete: 'restrict' }),
    serviceId: uuid('service_id').notNull().references(() => services.id, { onDelete: 'restrict' }),
    staffId: uuid('staff_id').references(() => staffMembers.id, { onDelete: 'set null' }),
    startAt: timestamp('start_at', { withTimezone: true }).notNull(),
    endAt: timestamp('end_at', { withTimezone: true }).notNull(),
    priceAtBooking: numeric('price_at_booking', { precision: 10, scale: 2, mode: 'number' }).notNull(),
    status: bookingStatusEnum('status').notNull().default('PENDING'),
    comment: text('comment'),
    // « Confirmer ma présence » depuis le rappel de la veille.
    presenceConfirmedAt: timestamp('presence_confirmed_at', { withTimezone: true }),
    createdAt: timestamp('created_at', { withTimezone: true }).defaultNow().notNull(),
    updatedAt: timestamp('updated_at', { withTimezone: true }).defaultNow().notNull(),
  },
  (table) => [
    index('bookings_customer_id_idx').on(table.customerId),
    index('bookings_service_id_idx').on(table.serviceId),
    index('bookings_staff_id_idx').on(table.staffId),
    index('bookings_start_at_idx').on(table.startAt),
    index('bookings_status_idx').on(table.status),
  ],
);

//  Avis

export const avis = pgTable(
  'avis',
  {
    id: uuid('id').primaryKey().defaultRandom(),
    bookingId: uuid('booking_id').notNull().references(() => bookings.id, { onDelete: 'cascade' }),
    rating: integer('rating').notNull(),
    comment: text('comment'),
    // Modération : un propriétaire signale un avis, un admin le garde ou le retire.
    moderationStatus: moderationStatusEnum('moderation_status'),
    reportedAt: timestamp('reported_at', { withTimezone: true }),
    reportReason: text('report_reason'),
    // Réponse publique du propriétaire de l'établissement.
    ownerReply: text('owner_reply'),
    ownerRepliedAt: timestamp('owner_replied_at', { withTimezone: true }),
    createdAt: timestamp('created_at', { withTimezone: true }).defaultNow().notNull(),
    updatedAt: timestamp('updated_at', { withTimezone: true }).defaultNow().notNull(),
  },
  (table) => [
    uniqueIndex('avis_booking_id_idx').on(table.bookingId),
    index('avis_moderation_idx').on(table.moderationStatus),
  ],
);


export const favoris = pgTable(
  'favoris',
  {
    id: uuid('id').primaryKey().defaultRandom(),
    userId: uuid('user_id').notNull().references(() => users.id, { onDelete: 'cascade' }),
    shopId: uuid('shop_id').notNull().references(() => shops.id, { onDelete: 'cascade' }),
    createdAt: timestamp('created_at', { withTimezone: true }).defaultNow().notNull(),
  },
  (table) => [
    uniqueIndex('favoris_user_shop_idx').on(
      table.userId,
      table.shopId,
    ),
    index('favoris_user_id_idx').on(table.userId),
  ],
);

//  Alertes de créneau
// Le client est prévenu quand un créneau se libère (annulation) sur sa période.

export const slotAlerts = pgTable(
  'slot_alerts',
  {
    id: uuid('id').primaryKey().defaultRandom(),
    userId: uuid('user_id').notNull().references(() => users.id, { onDelete: 'cascade' }),
    shopId: uuid('shop_id').references(() => shops.id, { onDelete: 'cascade' }),
    serviceId: uuid('service_id').references(() => services.id, { onDelete: 'cascade' }),
    dateFrom: date('date_from').notNull(),
    dateTo: date('date_to').notNull(),
    isActive: boolean('is_active').notNull().default(true),
    lastNotifiedAt: timestamp('last_notified_at', { withTimezone: true }),
    createdAt: timestamp('created_at', { withTimezone: true }).defaultNow().notNull(),
  },
  (table) => [
    index('slot_alerts_user_id_idx').on(table.userId),
    index('slot_alerts_active_idx').on(table.isActive, table.dateFrom, table.dateTo),
    check('slot_alerts_target_check', sql`${table.shopId} is not null or ${table.serviceId} is not null`),
  ],
);

//  Photos Boutiques

export const photosshops = pgTable(
  'photos_shops',
  {
    id: uuid('id').primaryKey().defaultRandom(),
    shopId: uuid('shop_id').notNull().references(() => shops.id, { onDelete: 'cascade' }),
    objectKey: text('object_key').notNull().unique(),
    caption: text('caption'),
    position: integer('position').notNull().default(0),
    isPrimary: boolean('is_primary').notNull().default(false),
    createdAt: timestamp('created_at', { withTimezone: true }).defaultNow().notNull(),
  },
  (table) => [
    index('photos_shops_shop_id_idx').on(table.shopId),
    index('photos_shops_position_idx').on(table.shopId, table.position),
  ],
);

//  Photos Services

export const photosServices = pgTable(
  'photos_services',
  {
    id: uuid('id').primaryKey().defaultRandom(),
    serviceId: uuid('service_id').notNull().references(() => services.id, { onDelete: 'cascade' }),
    objectKey: text('object_key').notNull().unique(),
    caption: text('caption'),
    position: integer('position').notNull().default(0),
    createdAt: timestamp('created_at', { withTimezone: true }).defaultNow().notNull(),
  },
  (table) => [
    index('photos_services_service_id_idx').on(table.serviceId),
    index('photos_services_position_idx').on(table.serviceId, table.position),
  ],
);

//  Notifications
// Liée à une réservation (`bookingId`) ou générale (`bookingId` null).
// Destinataire : un utilisateur (`userId`) ou un admin (`adminId`), jamais les deux.

export const notifications = pgTable(
  'notifications',
  {
    id: uuid('id').primaryKey().defaultRandom(),
    userId: uuid('user_id').references(() => users.id, { onDelete: 'cascade' }),
    adminId: uuid('admin_id').references(() => admins.id, { onDelete: 'cascade' }),
    bookingId: uuid('booking_id').references(() => bookings.id, { onDelete: 'set null' }),
    type: notificationTypeEnum('type').notNull().default('general'),
    title: text('title').notNull(),
    message: text('message').notNull(),
    // Page à ouvrir au clic (web), ex. `/reservations`.
    link: text('link'),
    isRead: boolean('is_read').notNull().default(false),
    createdAt: timestamp('created_at', { withTimezone: true }).defaultNow().notNull(),
  },
  (table) => [
    index('notifications_user_id_idx').on(table.userId),
    index('notifications_admin_id_idx').on(table.adminId),
    index('notifications_booking_id_idx').on(table.bookingId),
    index('notifications_read_idx').on(table.userId, table.isRead),
    check('notifications_recipient_check', sql`(${table.userId} is null) <> (${table.adminId} is null)`),
  ],
);

//  Encaissements
// Une visite payée : depuis une réservation (`bookingId`) ou un client de passage.

export const payments = pgTable(
  'payments',
  {
    id: uuid('id').primaryKey().defaultRandom(),
    shopId: uuid('shop_id').notNull().references(() => shops.id, { onDelete: 'cascade' }),
    bookingId: uuid('booking_id').references(() => bookings.id, { onDelete: 'set null' }),
    staffId: uuid('staff_id').references(() => staffMembers.id, { onDelete: 'set null' }),
    serviceId: uuid('service_id').references(() => services.id, { onDelete: 'set null' }),
    clientName: text('client_name').notNull(),
    amount: numeric('amount', { precision: 10, scale: 2, mode: 'number' }).notNull(),
    method: paymentMethodEnum('method').notNull(),
    source: paymentSourceEnum('source').notNull(),
    paidAt: timestamp('paid_at', { withTimezone: true }).defaultNow().notNull(),
    createdAt: timestamp('created_at', { withTimezone: true }).defaultNow().notNull(),
  },
  (table) => [
    index('payments_shop_paid_at_idx').on(table.shopId, table.paidAt),
    index('payments_booking_id_idx').on(table.bookingId),
  ],
);
