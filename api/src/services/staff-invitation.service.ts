import { createElement } from 'react';
import type { IShopRepo, IStaffInvitationRepo, IStaffMemberRepo, IUserRepo, StaffInvitationEntity } from '../repositories/interfaces.js';
import type { AcceptStaffInvitationInput, CreateStaffInvitationInput } from '../contracts/v1/staff-invitation/index.js';
import { AppError } from '../lib/errors.js';
import { generateToken, sha256 } from '../lib/crypto.js';
import { sendMail } from '../lib/mailer.js';
import { StaffInvitationEmail } from '../functions/staff-invitation-email.js';
import { requireOwnedShop, requireShop } from './ownership.js';
import { nextStaffColor, type StaffMemberView } from './staff-member.service.js';

export class StaffInvitationError extends AppError {}

const INVITATION_TTL_DAYS = 7;
const OWNER_APP_URL = process.env.OWNER_APP_URL ?? 'http://localhost:5174';

/**
 * Invite a professional by email. The raw token is only in the email; accepting
 * links the staff row to the invitee's own account (same email required).
 */
export class StaffInvitationService {
  constructor(
    private repo: IStaffInvitationRepo,
    private staffRepo: IStaffMemberRepo,
    private shopRepo: IShopRepo,
    private userRepo: IUserRepo,
  ) {}

  async list(ownerId: string, shopId: string): Promise<StaffInvitationEntity[]> {
    await requireOwnedShop(this.shopRepo, shopId, ownerId);
    return this.repo.findByShopId(shopId);
  }

  async create(ownerId: string, shopId: string, input: CreateStaffInvitationInput): Promise<StaffInvitationEntity> {
    const shop = await requireOwnedShop(this.shopRepo, shopId, ownerId);
    if (await this.repo.findPendingByEmail(shopId, input.email)) {
      throw new StaffInvitationError('An invitation is already pending for this email', 409);
    }
    const existingUser = await this.userRepo.findByEmail(input.email);
    if (existingUser && await this.staffRepo.findByShopAndUser(shopId, existingUser.id)) {
      throw new StaffInvitationError('This person is already in the team', 409);
    }

    const rawToken = generateToken();
    const invitation = await this.repo.create({
      shopId,
      email: input.email,
      role: input.role,
      tokenHash: sha256(rawToken),
      expiresAt: new Date(Date.now() + INVITATION_TTL_DAYS * 24 * 60 * 60 * 1000),
    });

    await sendMail({
      to: input.email,
      subject: `Invitation à rejoindre l'équipe de ${shop.name}`,
      react: createElement(StaffInvitationEmail, {
        shopName: shop.name,
        link: `${OWNER_APP_URL}/invitation?token=${encodeURIComponent(rawToken)}`,
        expiresInDays: INVITATION_TTL_DAYS,
      }),
    });
    return invitation;
  }

  async revoke(ownerId: string, id: string): Promise<void> {
    const invitation = await this.repo.findById(id);
    if (!invitation) throw new StaffInvitationError('Invitation not found', 404);
    await requireOwnedShop(this.shopRepo, invitation.shopId, ownerId);
    await this.repo.delete(id);
  }

  async preview(rawToken: string) {
    const invitation = await this.requireValid(rawToken);
    const shop = await requireShop(this.shopRepo, invitation.shopId);
    return {
      shopId: shop.id,
      shopName: shop.name,
      email: invitation.email,
      role: invitation.role,
      expiresAt: invitation.expiresAt,
    };
  }

  async accept(userId: string, input: AcceptStaffInvitationInput): Promise<StaffMemberView> {
    const invitation = await this.requireValid(input.token);
    const user = await this.userRepo.findById(userId);
    if (!user) throw new StaffInvitationError('Account not found', 404);
    if (user.email.toLowerCase() !== invitation.email.toLowerCase()) {
      throw new StaffInvitationError('This invitation was sent to another email address', 403);
    }
    if (await this.staffRepo.findByShopAndUser(invitation.shopId, userId)) {
      throw new StaffInvitationError('You are already in this team', 409);
    }

    const team = await this.staffRepo.findByShopId(invitation.shopId);
    const member = await this.staffRepo.create({
      shopId: invitation.shopId,
      userId,
      name: `${user.firstName} ${user.lastName}`,
      email: user.email,
      role: invitation.role,
      color: nextStaffColor(team.length),
    });
    await this.repo.markAccepted(invitation.id);
    return { ...member, serviceIds: [] };
  }

  /** 410: the link exists but can no longer be used (expired or already accepted). */
  private async requireValid(rawToken: string): Promise<StaffInvitationEntity> {
    const invitation = await this.repo.findValidByHash(sha256(rawToken));
    if (!invitation) throw new StaffInvitationError('Invalid or expired invitation', 410);
    return invitation;
  }
}
