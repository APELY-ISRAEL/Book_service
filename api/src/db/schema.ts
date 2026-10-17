import { pgTable, uuid, text, timestamp, boolean, integer, numeric, date, time, index, uniqueIndex, pgEnum } from 'drizzle-orm/pg-core';

export const admins = pgTable('admins', {
  id: uuid('id').primaryKey().defaultRandom(),
  email: text('email').notNull().unique(),
  phoneNumber: text('phone_number').unique(),
  passwordHash: text('password_hash').notNull(),
  firstName: text('first_name').notNull(),
  lastName: text('last_name').notNull(),
  role: text('role').$type<'super_admin' | 'admin'>().notNull().default('admin'),
  isActive: boolean('is_active').notNull().default(true),
  avatarKey: text('avatar_key'),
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
  purpose: text('purpose').$type<'activation' | 'password_reset'>().notNull(),
  expiresAt: timestamp('expires_at', { withTimezone: true }).notNull(),
  usedAt: timestamp('used_at', { withTimezone: true }),
  createdAt: timestamp('created_at', { withTimezone: true }).defaultNow().notNull(),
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
    avatarKey: text('avatar_key'),
    createdAt: timestamp('created_at', { withTimezone: true }).defaultNow().notNull(),
    updatedAt: timestamp('updated_at', { withTimezone: true }).defaultNow().notNull(),
  },
  (table) => [
    index('users_role_id_idx').on(table.roleId),
  ],
);

export const otpCodes = pgTable('otp_codes', {
  id: uuid('id').primaryKey().defaultRandom(),
  userId: uuid('user_id').notNull().references(() => users.id, { onDelete: 'cascade' }),
  code: text('code').notNull(),
  purpose: text('purpose').notNull(),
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

// ── Categories ──

export const categories = pgTable('categories', {
  id: uuid('id').primaryKey().defaultRandom(),
  name: text('name').notNull().unique(),
  description: text('description'),
  createdAt: timestamp('created_at', { withTimezone: true }).defaultNow().notNull(),
});

// ── Boutiques ──


export const boutiques = pgTable(
  'boutiques',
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
    createdAt: timestamp('created_at', { withTimezone: true,}).defaultNow().notNull(),
    updatedAt: timestamp('updated_at', {withTimezone: true,}).defaultNow().notNull(),},
  (table) => [
    index('boutiques_owner_id_idx').on(table.ownerId),
    index('boutiques_category_id_idx').on(table.categoryId),
    index('boutiques_ville_idx').on(table.ville),
  ],
);

// ── Services ──

export const services = pgTable(
  'services',
  {
    id: uuid('id').primaryKey().defaultRandom(),
    shopId: uuid('shop_id').notNull().references(() => boutiques.id, { onDelete: 'cascade' }),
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

// ── Disponibilites ──
// `specificDate` permet de définir une disponibilité pour une date précise.

export const disponibilites = pgTable(
  'disponibilites',
  {
    id: uuid('id').primaryKey().defaultRandom(),
    shopId: uuid('shop_id').notNull().references(() => boutiques.id, { onDelete: 'cascade' }),
    dayOfWeek: text('day_of_week').$type<'MONDAY' | 'TUESDAY' | 'WEDNESDAY' | 'THURSDAY' | 'FRIDAY' | 'SATURDAY' | 'SUNDAY'>().notNull(),
    startTime: time('start_time').notNull(),
    endTime: time('end_time').notNull(),
    specificDate: date('specific_date'),
    isActive: boolean('is_active').notNull().default(true),
    createdAt: timestamp('created_at', { withTimezone: true }).defaultNow().notNull(),
  },
  (table) => [
    index('disponibilites_shop_id_idx').on(table.shopId),
    index('disponibilites_day_idx').on(table.dayOfWeek),
    index('disponibilites_specific_date_idx').on(table.specificDate),
  ],
);

// ── Reservations ──
// `priceAtBooking` : prix conservé au moment de la réservation.

export const reservations = pgTable(
  'reservations',
  {
    id: uuid('id').primaryKey().defaultRandom(),
    customerId: uuid('customer_id').notNull().references(() => users.id, { onDelete: 'restrict' }),
    serviceId: uuid('service_id').notNull().references(() => services.id, { onDelete: 'restrict' }),
    startAt: timestamp('start_at', { withTimezone: true }).notNull(),
    endAt: timestamp('end_at', { withTimezone: true }).notNull(),
    priceAtBooking: numeric('price_at_booking', { precision: 10, scale: 2, mode: 'number' }).notNull(),
    status: text('status').$type<'PENDING' | 'ACCEPTED' | 'REJECTED' | 'CANCELLED' | 'COMPLETED'>().notNull().default('PENDING'),
    comment: text('comment'),
    createdAt: timestamp('created_at', { withTimezone: true }).defaultNow().notNull(),
    updatedAt: timestamp('updated_at', { withTimezone: true }).defaultNow().notNull(),
  },
  (table) => [
    index('reservations_customer_id_idx').on(table.customerId),
    index('reservations_service_id_idx').on(table.serviceId),
    index('reservations_start_at_idx').on(table.startAt),
    index('reservations_status_idx').on(table.status),
  ],
);

//  Avis 

export const avis = pgTable(
  'avis',
  {
    id: uuid('id').primaryKey().defaultRandom(),
    bookingId: uuid('booking_id').notNull().references(() => reservations.id, { onDelete: 'cascade' }),
    rating: integer('rating').notNull(),
    comment: text('comment'),
    createdAt: timestamp('created_at', { withTimezone: true }).defaultNow().notNull(),
    updatedAt: timestamp('updated_at', { withTimezone: true }).defaultNow().notNull(),
  },
  (table) => [
    uniqueIndex('avis_booking_id_idx').on(table.bookingId),
  ],
);



export const favoris = pgTable(
  'favoris',
  {
    id: uuid('id').primaryKey().defaultRandom(),
    userId: uuid('user_id').notNull().references(() => users.id, { onDelete: 'cascade' }),
    boutiqueId: uuid('boutique_id').notNull().references(() => boutiques.id, { onDelete: 'cascade' }),
    createdAt: timestamp('created_at', { withTimezone: true }).defaultNow().notNull(),
  },
  (table) => [
    uniqueIndex('favoris_user_boutique_idx').on(
      table.userId,
      table.boutiqueId,
    ),
    index('favoris_user_id_idx').on(table.userId),
  ],
);

//  Photos Boutiques 

export const photosBoutiques = pgTable(
  'photos_boutiques',
  {
    id: uuid('id').primaryKey().defaultRandom(),
    shopId: uuid('shop_id').notNull().references(() => boutiques.id, { onDelete: 'cascade' }),
    objectKey: text('object_key').notNull().unique(),
    caption: text('caption'),
    position: integer('position').notNull().default(0),
    isPrimary: boolean('is_primary').notNull().default(false),
    createdAt: timestamp('created_at', { withTimezone: true }).defaultNow().notNull(),
  },
  (table) => [
    index('photos_boutiques_shop_id_idx').on(table.shopId),
    index('photos_boutiques_position_idx').on(table.shopId, table.position),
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

export const notifications = pgTable(
  'notifications',
  {
    id: uuid('id').primaryKey().defaultRandom(),
    userId: uuid('user_id').notNull().references(() => users.id, { onDelete: 'cascade' }),
    bookingId: uuid('booking_id').references(() => reservations.id, { onDelete: 'set null' }),
    title: text('title').notNull(),
    message: text('message').notNull(),
    isRead: boolean('is_read').notNull().default(false),
    createdAt: timestamp('created_at', { withTimezone: true }).defaultNow().notNull(),
  },
  (table) => [
    index('notifications_user_id_idx').on(table.userId),
    index('notifications_booking_id_idx').on(table.bookingId),
    index('notifications_read_idx').on(table.userId, table.isRead),
  ],
);