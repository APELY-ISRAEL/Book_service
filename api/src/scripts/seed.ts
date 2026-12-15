import 'dotenv/config';
import { randomUUID } from 'node:crypto';
import { and, count, eq, isNull } from 'drizzle-orm';
import { closeDatabase, db } from '../db/index.js';
import { admins, ownerProfiles, platformSettings, roles, shopSettings, shops, users } from '../db/schema.js';
import type { AdminRole } from '../contracts/v1/admin/index.js';
import { hashPassword } from '../middleware/admin-auth.js';

/**
 * Idempotent seed: `npm run db:seed` (safe to run again after each migration).
 *
 * Two kinds of accounts, in two tables:
 * - `admins` — the platform team (console admin): `super_admin` and `admin`;
 * - `users`  — the app accounts, with a role from `roles`: CLIENT or PROPRIETAIRE.
 * Categories are not seeded: admins create them from the console.
 *
 * Steps:
 * 1. the user roles (CLIENT, PROPRIETAIRE), required by signup;
 * 2. the platform settings row;
 * 3. the first super admin (SEED_ADMIN_*), only if no super admin exists yet,
 *    and an optional plain admin (SEED_STANDARD_ADMIN_*), only if its email is free;
 * 4. backfill rows the new tables expect for existing data: an owner profile per
 *    PROPRIETAIRE, a settings row per shop.
 */

async function seedRoles() {
  await db.insert(roles).values([{ name: 'CLIENT' }, { name: 'PROPRIETAIRE' }]).onConflictDoNothing();
  console.info('[seed] Roles ready: CLIENT, PROPRIETAIRE');
}

async function seedPlatformSettings() {
  const [existing] = await db.select({ value: count() }).from(platformSettings);
  if ((existing?.value ?? 0) > 0) {
    console.info('[seed] Platform settings already exist — skipping');
    return;
  }

  await db.insert(platformSettings).values({
    name: process.env.SEED_PLATFORM_NAME || 'Sérénité RDV',
    supportEmail: (process.env.SEED_SUPPORT_EMAIL || process.env.SEED_ADMIN_EMAIL || 'support@serenite-rdv.fr').toLowerCase(),
  });
  console.info('[seed] Platform settings created');
}

async function createAdmin(role: AdminRole, prefix: 'SEED_ADMIN' | 'SEED_STANDARD_ADMIN') {
  const email = process.env[`${prefix}_EMAIL`]?.toLowerCase();
  const password = process.env[`${prefix}_PASSWORD`];
  if (!email || !password) return false;

  const [taken] = await db.select({ id: admins.id }).from(admins).where(eq(admins.email, email));
  if (taken) {
    console.info(`[seed] Admin ${email} already exists — skipping`);
    return true;
  }

  const now = new Date();
  await db.insert(admins).values({
    id: randomUUID(),
    email,
    passwordHash: await hashPassword(password),
    firstName: process.env[`${prefix}_FIRST_NAME`] || (role === 'super_admin' ? 'Super' : 'Admin'),
    lastName: process.env[`${prefix}_LAST_NAME`] || 'Admin',
    role,
    isActive: true,
    createdAt: now,
    updatedAt: now,
  });
  console.info(`[seed] ${role} created: ${email}`);
  return true;
}

async function seedAdmins() {
  const [superAdmins] = await db.select({ value: count() }).from(admins).where(eq(admins.role, 'super_admin'));
  if ((superAdmins?.value ?? 0) > 0) {
    console.info('[seed] A super admin already exists — skipping super admin');
  } else if (!(await createAdmin('super_admin', 'SEED_ADMIN'))) {
    console.warn('[seed] No super admin yet: set SEED_ADMIN_EMAIL and SEED_ADMIN_PASSWORD to create the first one');
  }

  // Optional: a plain admin to test the non-super-admin console.
  await createAdmin('admin', 'SEED_STANDARD_ADMIN');
}

async function backfillOwnerProfiles() {
  const missing = await db
    .select({ userId: users.id })
    .from(users)
    .innerJoin(roles, eq(users.roleId, roles.id))
    .leftJoin(ownerProfiles, eq(ownerProfiles.userId, users.id))
    .where(and(eq(roles.name, 'PROPRIETAIRE'), isNull(ownerProfiles.userId)));
  if (missing.length === 0) return;

  await db.insert(ownerProfiles).values(missing).onConflictDoNothing();
  console.info(`[seed] Owner profiles created for ${missing.length} existing owner(s)`);
}

async function backfillShopSettings() {
  const missing = await db
    .select({ shopId: shops.id })
    .from(shops)
    .leftJoin(shopSettings, eq(shopSettings.shopId, shops.id))
    .where(isNull(shopSettings.shopId));
  if (missing.length === 0) return;

  await db.insert(shopSettings).values(missing.map((row) => ({ ...row, autoConfirm: false }))).onConflictDoNothing();
  console.info(`[seed] Settings created for ${missing.length} existing shop(s)`);
}

async function seed() {
  await seedRoles();
  await seedPlatformSettings();
  await seedAdmins();
  await backfillOwnerProfiles();
  await backfillShopSettings();
}

try {
  await seed();
} finally {
  await closeDatabase();
}
