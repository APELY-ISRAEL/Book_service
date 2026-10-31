import type { IPushTokenRepo, PushTokenEntity } from '../repositories/interfaces.js';
import type { RegisterPushTokenInput, UnregisterPushTokenInput } from '../contracts/v1/push-token/index.js';

/** Devices that receive the user's push notifications (sending is not wired yet). */
export class PushTokenService {
  constructor(private repo: IPushTokenRepo) {}

  async register(userId: string, input: RegisterPushTokenInput): Promise<PushTokenEntity> {
    return this.repo.upsert(userId, input.token, input.platform);
  }

  /** Idempotent: unknown tokens are ignored (logout must never fail). */
  async unregister(userId: string, input: UnregisterPushTokenInput): Promise<void> {
    await this.repo.deleteToken(userId, input.token);
  }
}
