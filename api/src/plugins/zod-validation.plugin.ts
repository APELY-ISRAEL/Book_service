import type { FastifyInstance, FastifyRequest, FastifyReply } from 'fastify';
import fp from 'fastify-plugin';
import { ZodError } from 'zod';

// ── Constants ──

const API_VERSION_PARAM = 'api-version';
const DEFAULT_VERSION = 'v1';
const SUPPORTED_VERSIONS = ['v1'] as const;

export type ApiVersion = (typeof SUPPORTED_VERSIONS)[number];

// ── Route-level schema declaration ──

export interface RouteSchemaConfig {
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  body?: any;
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  params?: any;
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  querystring?: any;
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  response?: any;
}

/**
 * Versioned schema map: { v1: { body, params, querystring, response }, v2: { ... } }
 * Routes can provide either a single RouteSchemaConfig (applied to all versions)
 * or a record keyed by version for dynamic contract selection.
 */
export type VersionedSchemaConfig = Partial<Record<ApiVersion, RouteSchemaConfig>>;

declare module 'fastify' {
  interface FastifyContextConfig {
    /** Single schema applied regardless of version */
    zodSchema?: RouteSchemaConfig;
    /** Versioned schemas — selected dynamically via Api-Version header */
    zodSchemaVersioned?: VersionedSchemaConfig;
  }
  interface FastifyRequest {
    apiVersion: ApiVersion;
  }
}

// ── Structured validation error response ──

export interface ValidationErrorResponse {
  statusCode: 400;
  error: 'Validation Error';
  message: string;
  details: { path: string; message: string }[];
}

function formatZodError(error: ZodError): ValidationErrorResponse {
  const details = error.issues.map((issue) => ({
    path: issue.path.join('.'),
    message: issue.message,
  }));

  return {
    statusCode: 400,
    error: 'Validation Error',
    message: 'Request validation failed',
    details,
  };
}

function resolveVersion(request: FastifyRequest, reply: FastifyReply): ApiVersion | null {
  const query = request.query as Record<string, unknown>;
  const requested = typeof query[API_VERSION_PARAM] === 'string' ? query[API_VERSION_PARAM] : undefined;

  if (!requested) {
    reply.code(400).send({
      statusCode: 400,
      error: 'Missing API Version',
      message: `The "${API_VERSION_PARAM}" query parameter is required. Supported versions: ${SUPPORTED_VERSIONS.join(', ')}`,
    });
    return null;
  }

  if (SUPPORTED_VERSIONS.includes(requested as ApiVersion)) {
    return requested as ApiVersion;
  }

  reply.code(400).send({
    statusCode: 400,
    error: 'Invalid API Version',
    message: `Unsupported api-version: "${requested}". Supported versions: ${SUPPORTED_VERSIONS.join(', ')}`,
  });
  return null;
}

// ── Paths exempt from api-version requirement ──

const VERSION_EXEMPT_PATHS = ['/health'];
// Prefixes exempt from the api-version requirement (e.g. Swagger UI + spec).
const VERSION_EXEMPT_PREFIXES = ['/docs'];

async function zodValidationPlugin(fastify: FastifyInstance) {
  // Decorate request with apiVersion (set in onRequest)
  fastify.decorateRequest('apiVersion', DEFAULT_VERSION);

  // Check api-version on all requests except exempt paths
  fastify.addHook('onRequest', async (request: FastifyRequest, reply: FastifyReply) => {
    const path = request.url.split('?')[0] ?? request.url;
    const exempt =
      VERSION_EXEMPT_PATHS.includes(path) ||
      VERSION_EXEMPT_PREFIXES.some((prefix) => path === prefix || path.startsWith(`${prefix}/`));
    if (exempt) {
      request.apiVersion = DEFAULT_VERSION;
      return;
    }
    const version = resolveVersion(request, reply);
    // Returning the reply stops the chain: route guards (authGuard…) must not answer again.
    if (!version) return reply;
    request.apiVersion = version;
  });

  // Validate request payload against Zod schemas
  fastify.addHook('preValidation', async (request: FastifyRequest, reply: FastifyReply) => {
    const config = request.routeOptions.config;
    const version = request.apiVersion;
    const schema = config?.zodSchemaVersioned?.[version] ?? config?.zodSchema;
    if (!schema) return;

    try {
      if (schema.params) {
        request.params = schema.params.parse(request.params);
      }
      if (schema.querystring) {
        request.query = schema.querystring.parse(request.query);
      }
      if (schema.body) {
        request.body = schema.body.parse(request.body);
      }
    } catch (err) {
      if (err instanceof ZodError) {
        return reply.code(400).send(formatZodError(err));
      }
      throw err;
    }
  });

  // Serialize response through Zod response schema (strips unknown fields, validates shape)
  fastify.addHook('preSerialization', async (request, reply, payload) => {
    // Only apply response contract to success responses (2xx)
    const statusCode = reply.statusCode;
    if (statusCode < 200 || statusCode >= 300) return payload;

    const config = request.routeOptions.config;
    const version = request.apiVersion;
    const schema = config?.zodSchemaVersioned?.[version] ?? config?.zodSchema;

    if (!schema?.response || !payload) return payload;

    // JSON round-trip converts Date→ISO string and strips undefined
    const serializable = JSON.parse(JSON.stringify(payload));
    return schema.response.parse(serializable);
  });

  // Echo Api-Version header in response
  fastify.addHook('onSend', async (request, _reply, payload) => {
    if (!_reply.sent) {
      _reply.header('Api-Version', request.apiVersion);
    }
    return payload;
  });
}

export default fp(zodValidationPlugin, { name: 'zod-validation' });