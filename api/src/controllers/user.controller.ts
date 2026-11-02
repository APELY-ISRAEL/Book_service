import type { FastifyInstance } from "fastify";
import { z } from "zod";
import {
  CreateUserRequest,
  LoginRequest,
  RefreshSessionRequest,
  LogoutRequest,
  ResendOtpRequest,
  ActivateAccountRequest,
  ForgotPasswordRequest,
  ResetPasswordRequest,
  ResendOtpResponse,
  RoleResponse,
  AuthResponse,
  ActivateAccountResponse,
  UserProfileResponse,
  type CreateUserInput,
  type LoginInput,
  type RefreshSessionInput,
  type LogoutInput,
  type ResendOtpInput,
  type ActivateAccountInput,
  type ForgotPasswordInput,
  type ResetPasswordInput,
} from "../contracts/v1/index.js";
import {
  UpdateUserRequest,
  UpdatePasswordRequest,
  UserIdParam,
  type UpdateUserInput,
} from "../contracts/v1/user/index.js";
import {
  AvatarUploadUrlRequest,
  SetAvatarRequest,
  AvatarUploadUrlResponse,
  AvatarResponse,
  type AvatarUploadUrlInput,
  type SetAvatarInput,
} from "../contracts/v1/avatar/index.js";
import { AuthService, AuthError } from "../services/auth.service.js";
import { UserService, UserError } from "../services/user.service.js";
import { AvatarService, AvatarError } from "../services/avatar.service.js";
import { RoleService } from "../services/role.service.js";
import { UserProfileMapper } from "../services/user-profile.js";
import { isStorageConfigured } from "../storage/index.js";
import { authGuard, requireRole } from "../middleware/auth.js";

/**
 * User controller — the full user (non-admin) identity lifecycle.
 *
 * Public `/auth/*` routes (signup, login, OTP activation, password reset) let a
 * user create and authenticate an account. Guarded `/me/*` routes let the
 * authenticated user manage their own profile. Auth is applied per-route so the
 * `/auth/*` routes stay public while `/me/*` requires a valid JWT.
 */
export async function userController(app: FastifyInstance) {
  const auth = new AuthService(app.userRepo, app.otpRepo, app.userRefreshSessionRepo, app.roleRepo, app.ownerProfileRepo);
  const service = new UserService(app.userRepo, app.userRefreshSessionRepo);
  const avatars = new AvatarService(app.userRepo, 'user');
  const profiles = new UserProfileMapper(app.roleRepo);
  const roles = new RoleService(app.roleRepo);

  // ── Auth (public) ──

  // ── Roles (signup form: CLIENT / PROPRIETAIRE) ──
  app.get("/roles", {
    config: { zodSchema: { response: z.array(RoleResponse) } },
  }, async (_req, reply) => {
    return reply.send(await roles.list());
  });

  // ── Signup ──
  app.post("/auth/signup", {
    config: {
      zodSchema: { body: CreateUserRequest, response: UserProfileResponse },
      apiDocs: { successStatus: 201, errors: [400, 409] },
    },
  }, async (req, reply) => {
    try {
      const result = await auth.signup(req.body as CreateUserInput);
      return reply.code(201).send(result);
    } catch (err) {
      if (err instanceof AuthError) {
        return reply.code(err.statusCode).send({ error: err.message });
      }
      throw err;
    }
  });

  // ── Login ──
  app.post("/auth/login", {
    config: { zodSchema: { body: LoginRequest, response: AuthResponse } },
  }, async (req, reply) => {
    try {
      const result = await auth.login(req.body as LoginInput);
      return reply.code(200).send(result);
    } catch (err) {
      if (err instanceof AuthError) {
        return reply.code(err.statusCode).send({ error: err.message });
      }
      throw err;
    }
  });

  app.post("/auth/refresh", {
    config: { zodSchema: { body: RefreshSessionRequest, response: AuthResponse } },
  }, async (req, reply) => {
    try {
      const { refreshToken } = req.body as RefreshSessionInput;
      return reply.code(200).send(await auth.refresh(refreshToken));
    } catch (err) {
      if (err instanceof AuthError) {
        return reply.code(err.statusCode).send({ error: err.message });
      }
      throw err;
    }
  });

  app.post("/auth/logout", {
    config: { zodSchema: { body: LogoutRequest }, apiDocs: { successStatus: 204 } },
  }, async (req, reply) => {
    const { refreshToken } = req.body as LogoutInput;
    await auth.logout(refreshToken);
    return reply.code(204).send();
  });

  // ── Resend OTP ──
  app.post("/auth/resend-otp", {
    config: { zodSchema: { body: ResendOtpRequest, response: ResendOtpResponse } },
  }, async (req, reply) => {
    try {
      const { email, purpose } = req.body as ResendOtpInput;
      const result = await auth.resendOtp(email, purpose);
      return reply.code(200).send(result);
    } catch (err) {
      if (err instanceof AuthError) {
        return reply.code(err.statusCode).send({ error: err.message });
      }
      throw err;
    }
  });

  // ── Activate account (verify OTP) ──
  app.post("/auth/activate-account", {
    config: { zodSchema: { body: ActivateAccountRequest, response: ActivateAccountResponse } },
  }, async (req, reply) => {
    try {
      const { email, code } = req.body as ActivateAccountInput;
      const result = await auth.verifyOtp(email, code);
      return reply.code(200).send(result);
    } catch (err) {
      if (err instanceof AuthError) {
        return reply.code(err.statusCode).send({ error: err.message });
      }
      throw err;
    }
  });

  // ── Forgot password ──
  app.post("/auth/forgot-password", {
    config: { zodSchema: { body: ForgotPasswordRequest } },
  }, async (req, reply) => {
    try {
      const { email } = req.body as ForgotPasswordInput;
      const result = await auth.forgotPassword(email);
      return reply.code(200).send(result);
    } catch (err) {
      if (err instanceof AuthError) {
        return reply.code(err.statusCode).send({ error: err.message });
      }
      throw err;
    }
  });

  // ── Verify forgot-password OTP ── Reset password ──
  app.post("/auth/reset-password", {
    config: { zodSchema: { body: ResetPasswordRequest } },
  }, async (req, reply) => {
    try {
      const { email, code, newPassword } = req.body as ResetPasswordInput;
      const result = await auth.resetPassword(email, code, newPassword);
      return reply.code(200).send(result);
    } catch (err) {
      if (err instanceof AuthError) {
        return reply.code(err.statusCode).send({ error: err.message });
      }
      throw err;
    }
  });

  // ── Current user (/me, JWT-guarded per-route) ──

  // UserProfileResponse needs the role name and a signed avatar URL.
  const sendCurrentUser = async (userId: string, reply: any) => {
    const user = await service.getMe(userId);
    return reply.send(await profiles.toView(user));
  };

  const sendUpdatedUser = async (userId: string, body: UpdateUserInput, reply: any) => {
    const user = await service.update(userId, body);
    return reply.send(await profiles.toView(user));
  };

  app.get("/me", {
    onRequest: [authGuard],
    config: { zodSchema: { response: UserProfileResponse } },
  }, async (req: any, reply) => {
    try {
      return await sendCurrentUser(req.userId, reply);
    } catch (err) {
      if (err instanceof UserError) {
        return reply.code(err.statusCode).send({ error: err.message });
      }
      throw err;
    }
  });

  app.patch("/me", {
    onRequest: [authGuard],
    config: { zodSchema: { body: UpdateUserRequest, response: UserProfileResponse } },
  }, async (req: any, reply) => {
    try {
      return await sendUpdatedUser(req.userId, req.body, reply);
    } catch (err) {
      if (err instanceof UserError) {
        return reply.code(err.statusCode).send({ error: err.message });
      }
      throw err;
    }
  });

  // Owners deactivate their account instead (POST /me/deactivate): their history must stay traceable.
  app.delete("/me", { onRequest: [authGuard, requireRole('CLIENT')] }, async (req: any, reply) => {
    try {
      await service.delete(req.userId);
      return reply.code(200).send({ message: 'Account deleted' });
    } catch (err) {
      if (err instanceof UserError) {
        return reply.code(err.statusCode).send({ error: err.message });
      }
      throw err;
    }
  });

  app.get("/me/:userId", {
    onRequest: [authGuard],
    config: { zodSchema: { params: z.object({ userId: UserIdParam.shape.id }), response: UserProfileResponse } },
  }, async (req: any, reply) => {
    try {
      const { userId } = req.params;
      if (userId !== req.userId) return reply.code(403).send({ error: "Forbidden" });
      return await sendCurrentUser(userId, reply);
    } catch (err) {
      if (err instanceof UserError) {
        return reply.code(err.statusCode).send({ error: err.message });
      }
      throw err;
    }
  });

  app.patch("/me/:userId", {
    onRequest: [authGuard],
    config: { zodSchema: { params: z.object({ userId: UserIdParam.shape.id }), body: UpdateUserRequest, response: UserProfileResponse } },
  }, async (req: any, reply) => {
    try {
      const { userId } = req.params;
      if (userId !== req.userId) return reply.code(403).send({ error: "Forbidden" });
      return await sendUpdatedUser(userId, req.body, reply);
    } catch (err) {
      if (err instanceof UserError) {
        return reply.code(err.statusCode).send({ error: err.message });
      }
      throw err;
    }
  });

  app.delete("/me/:userId", {
    onRequest: [authGuard, requireRole('CLIENT')],
    config: { zodSchema: { params: z.object({ userId: UserIdParam.shape.id }) } },
  }, async (req: any, reply) => {
    try {
      const { userId } = req.params;
      if (userId !== req.userId) return reply.code(403).send({ error: "Forbidden" });
      await service.delete(userId);
      return reply.code(200).send({ message: 'Account deleted' });
    } catch (err) {
      if (err instanceof UserError) {
        return reply.code(err.statusCode).send({ error: err.message });
      }
      throw err;
    }
  });

  app.patch("/me/password", {
    onRequest: [authGuard],
    config: { zodSchema: { body: UpdatePasswordRequest } },
  }, async (req: any, reply) => {
    try {
      await service.updatePassword(req.userId, req.body);
      return reply.code(200).send({ message: 'Password updated' });
    } catch (err) {
      if (err instanceof UserError) {
        return reply.code(err.statusCode).send({ error: err.message });
      }
      throw err;
    }
  });

  // ── Profile picture (avatar) ──

  // POST /me/avatar/upload-url — request a signed URL to upload an avatar
  app.post("/me/avatar/upload-url", {
    onRequest: [authGuard],
    config: { zodSchema: { body: AvatarUploadUrlRequest, response: AvatarUploadUrlResponse } },
  }, async (req: any, reply) => {
    if (!isStorageConfigured()) return storageUnavailable(reply);
    try {
      const result = await avatars.createUploadUrl(req.userId, req.body as AvatarUploadUrlInput);
      return reply.code(201).send(result);
    } catch (err) {
      return handleAvatarError(err, reply);
    }
  });

  // PUT /me/avatar — set the uploaded object as the user's avatar
  app.put("/me/avatar", {
    onRequest: [authGuard],
    config: { zodSchema: { body: SetAvatarRequest, response: AvatarResponse } },
  }, async (req: any, reply) => {
    if (!isStorageConfigured()) return storageUnavailable(reply);
    try {
      const result = await avatars.setAvatar(req.userId, req.body as SetAvatarInput);
      return reply.code(200).send(result);
    } catch (err) {
      return handleAvatarError(err, reply);
    }
  });

  // DELETE /me/avatar — remove the user's avatar
  app.delete("/me/avatar", { onRequest: [authGuard] }, async (req: any, reply) => {
    if (!isStorageConfigured()) return storageUnavailable(reply);
    try {
      await avatars.removeAvatar(req.userId);
      return reply.code(204).send();
    } catch (err) {
      return handleAvatarError(err, reply);
    }
  });
}

/** 503 response for when object storage isn't configured. */
function storageUnavailable(reply: any) {
  return reply.code(503).send({ error: 'File storage is not configured on this server' });
}

function handleAvatarError(err: unknown, reply: any) {
  if (err instanceof AvatarError) {
    return reply.code(err.statusCode).send({ error: err.message });
  }
  throw err;
}