import 'dotenv/config';
import { randomUUID } from 'node:crypto';
import { count } from 'drizzle-orm';
import { closeDatabase, db } from '../db/index.js';
import { admins, roles } from '../db/schema.js';
import { hashPassword } from '../middleware/admin-auth.js';

/**
 * Idempotent seed: `npm run db:seed`
 * - the roles (CLIENT, PROPRIETAIRE), required by signup;
 * - the first super admin, only if no admin exists yet, from
 *   SEED_ADMIN_EMAIL / SEED_ADMIN_PASSWORD / SEED_ADMIN_FIRST_NAME / SEED_ADMIN_LAST_NAME.
 */
async function seed() {
  await db.insert(roles).values([{ name: 'CLIENT' }, { name: 'PROPRIETAIRE' }]).onConflictDoNothing();
  console.info('[seed] Roles ready: CLIENT, PROPRIETAIRE');

  const [existing] = await db.select({ value: count() }).from(admins);
  if ((existing?.value ?? 0) > 0) {
    console.info('[seed] Admins already exist — skipping super admin');
    return;
  }

  const email = process.env.SEED_ADMIN_EMAIL?.toLowerCase();
  const password = process.env.SEED_ADMIN_PASSWORD;
  if (!email || !password) {
    console.warn('[seed] No admin yet: set SEED_ADMIN_EMAIL and SEED_ADMIN_PASSWORD to create the first super admin');
    return;
  }

  const now = new Date();
  await db.insert(admins).values({
    id: randomUUID(),
    email,
    passwordHash: await hashPassword(password),
    firstName: process.env.SEED_ADMIN_FIRST_NAME ?? 'Super',
    lastName: process.env.SEED_ADMIN_LAST_NAME ?? 'Admin',
    role: 'super_admin',
    isActive: true,
    createdAt: now,
    updatedAt: now,
  });
  console.info(`[seed] Super admin created: ${email}`);
}

try {
  await seed();
} finally {
  await closeDatabase();
}
