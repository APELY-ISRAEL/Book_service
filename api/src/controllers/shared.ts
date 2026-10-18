import type { FastifyReply, FastifyRequest } from 'fastify';
import { isStorageConfigured } from '../storage/index.js';

/** 503 on photo routes when object storage isn't configured (use first in `onRequest`). */
export async function storageGuard(_request: FastifyRequest, reply: FastifyReply) {
  if (!isStorageConfigured()) {
    return reply.code(503).send({ error: 'File storage is not configured on this server' });
  }
}
