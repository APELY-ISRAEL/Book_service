import type { FastifyInstance } from 'fastify';
import fp from 'fastify-plugin';
import swagger from '@fastify/swagger';
import swaggerUi from '@fastify/swagger-ui';
import { z } from 'zod';
import type { RouteSchemaConfig } from './zod-validation.plugin.js';

/**
 * OpenAPI / Swagger UI.
 *
 * Routes declare their contracts as Zod schemas under `config.zodSchema`
 * (consumed at runtime by the zod-validation plugin), NOT via Fastify's native
 * `schema`. So @fastify/swagger can't see them automatically — we bridge the gap
 * in `transform`, converting each Zod schema to JSON Schema purely for docs.
 * Runtime validation is untouched.
 *
 * Every request requires an `api-version` query param, so we inject it into each
 * documented operation to keep "Try it out" working.
 *
 * Routes may also declare `config.apiDocs` to document the real success status
 * code (e.g. 201/204) and the error codes they can return.
 */

/** Doc-only route metadata (does not affect runtime validation). */
export interface RouteDocs {
  summary?: string;
  description?: string;
  /** Success status code the handler returns (default 200). */
  successStatus?: number;
  successDescription?: string;
  /** Error status codes this route can return, documented with a standard body. */
  errors?: number[];
}

declare module 'fastify' {
  interface FastifyContextConfig {
    apiDocs?: RouteDocs;
  }
}

/**
 * Zod 4 → OpenAPI 3.0 JSON Schema (native `z.toJSONSchema`; the
 * zod-to-json-schema package only understands Zod 3 and produced `{}`).
 * `io: 'input'` documents what the client sends (defaults optional),
 * `io: 'output'` what the API returns.
 */
const jsonSchema = (schema: unknown, io: 'input' | 'output' = 'input') => {
  const out = z.toJSONSchema(schema as z.ZodType, { target: 'openapi-3.0', io, unrepresentable: 'any' }) as Record<string, unknown>;
  delete out.$schema;
  return out;
};

const API_VERSION_PARAM = {
  type: 'string',
  enum: ['v1'],
  default: 'v1',
  description: 'Required API version.',
} as const;

// eslint-disable-next-line @typescript-eslint/no-explicit-any
function withApiVersion(querystring: any) {
  const base = querystring && typeof querystring === 'object' ? { ...querystring } : { type: 'object', properties: {} };
  base.type = 'object';
  base.properties = { ...(base.properties ?? {}), 'api-version': { ...API_VERSION_PARAM } };
  base.required = Array.from(new Set([...(base.required ?? []), 'api-version']));
  return base;
}

// ── Standard error response bodies ──
// AdminError-style handlers reply with { error }, while the zod-validation
// plugin's 400s reply with { statusCode, error, message, details }.

const ERROR_BODY = {
  type: 'object',
  properties: { error: { type: 'string' } },
  required: ['error'],
} as const;

const VALIDATION_ERROR_BODY = {
  type: 'object',
  properties: {
    statusCode: { type: 'integer' },
    error: { type: 'string' },
    message: { type: 'string' },
    details: {
      type: 'array',
      items: {
        type: 'object',
        properties: { path: { type: 'string' }, message: { type: 'string' } },
      },
    },
  },
} as const;

const ERROR_DESCRIPTIONS: Record<number, string> = {
  400: 'Bad request (validation failed or missing/invalid api-version)',
  401: 'Unauthorized',
  403: 'Forbidden',
  404: 'Not found',
  409: 'Conflict',
  500: 'Internal server error',
};

function errorResponse(code: number) {
  const body = code === 400 ? VALIDATION_ERROR_BODY : ERROR_BODY;
  return { ...body, description: ERROR_DESCRIPTIONS[code] ?? 'Error' };
}

async function swaggerPlugin(fastify: FastifyInstance) {
  await fastify.register(swagger, {
    mode: 'dynamic',
    openapi: {
      openapi: '3.0.3',
      info: {
        title: 'I-BOOKING API',
        description: 'Auto-generated from route Zod contracts. Every request requires the `api-version` query param (v1).',
        version: '0.1.0',
      },
      components: {
        securitySchemes: {
          bearerAuth: { type: 'http', scheme: 'bearer', bearerFormat: 'JWT' },
        },
      },
    },
    transform: ({ schema, url, route }) => {
      const cfg: RouteSchemaConfig | undefined =
        route?.config?.zodSchema ?? route?.config?.zodSchemaVersioned?.v1;
      const docs: RouteDocs | undefined = route?.config?.apiDocs;

      // eslint-disable-next-line @typescript-eslint/no-explicit-any
      const out: any = { ...schema };

      if (cfg?.body) out.body = jsonSchema(cfg.body);
      if (cfg?.params) out.params = jsonSchema(cfg.params);

      // Build documented responses: success (with correct status code) + errors.
      // eslint-disable-next-line @typescript-eslint/no-explicit-any
      const responses: Record<string, any> = {};
      const successStatus = docs?.successStatus ?? 200;
      if (cfg?.response) {
        responses[successStatus] = {
          ...jsonSchema(cfg.response, 'output'),
          description: docs?.successDescription ?? 'Success',
        };
      } else {
        responses[successStatus] = {
          description: docs?.successDescription ?? (successStatus === 204 ? 'No Content' : 'Success'),
        };
      }
      for (const code of docs?.errors ?? []) {
        responses[code] = errorResponse(code);
      }
      out.response = responses;

      // Routes behind authGuard / adminAuthGuard need the bearer token: without
      // `security`, Swagger UI never sends the token set with "Authorize".
      const hooks = [route?.onRequest ?? []].flat(2) as { name?: string }[];
      if (hooks.some((hook) => hook?.name === 'authGuard' || hook?.name === 'adminAuthGuard')) {
        out.security = [{ bearerAuth: [] }];
      }

      if (docs?.summary) out.summary = docs.summary;
      if (docs?.description) out.description = docs.description;

      const baseQuery = cfg?.querystring ? jsonSchema(cfg.querystring) : out.querystring;
      // /health is exempt from the api-version requirement — don't document it there.
      out.querystring = url === '/health' ? baseQuery : withApiVersion(baseQuery);

      // Group operations in the UI by their top-level path segment; admin routes
      // by their second one too ("admin/categories"), else "admin" holds everything.
      const [segment, sub] = url.split('/').filter(Boolean);
      if (segment) out.tags = [segment === 'admin' && sub && !sub.startsWith(':') ? `admin/${sub}` : segment];

      // Normalize the "/" collection route (registered as "/prefix/") to a
      // clean "/prefix" — Fastify serves both, so Try-it-out still works.
      const cleanUrl = url.length > 1 && url.endsWith('/') ? url.slice(0, -1) : url;

      return { schema: out, url: cleanUrl };
    },
  });

  await fastify.register(swaggerUi, {
    routePrefix: '/docs',
    uiConfig: { docExpansion: 'list', deepLinking: true },
  });
}

export default fp(swaggerPlugin, { name: 'swagger' });