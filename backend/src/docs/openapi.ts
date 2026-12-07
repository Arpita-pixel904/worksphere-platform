export const openApiSpec = {
  openapi: '3.0.3',
  info: {
    title: 'WorkSphere Multi-Tenant Core API',
    version: '1.0.0',
    description:
      'REST API for multi-tenant organizations, RBAC projects/tasks, optimistic concurrency control, and idempotent webhooks.',
  },
  servers: [
    { url: 'http://localhost:5000', description: 'Local Development Server' },
  ],
  components: {
    securitySchemes: {
      BearerAuth: {
        type: 'http',
        scheme: 'bearer',
        bearerFormat: 'JWT',
      },
    },
    parameters: {
      OrganizationHeader: {
        name: 'x-organization-id',
        in: 'header',
        required: true,
        schema: { type: 'string', format: 'uuid' },
        description: 'Active tenant organization UUID for strict data isolation',
      },
    },
    schemas: {
      ErrorResponse: {
        type: 'object',
        properties: {
          error: { type: 'string', example: 'Forbidden: Role AUDITOR does not have permission' },
        },
      },
      TaskUpdateRequest: {
        type: 'object',
        required: ['version'],
        properties: {
          title: { type: 'string', example: 'Implement Optimistic Locking' },
          status: { type: 'string', enum: ['TODO', 'IN_PROGRESS', 'IN_REVIEW', 'DONE'] },
          priority: { type: 'string', enum: ['LOW', 'MEDIUM', 'HIGH', 'CRITICAL'] },
          version: {
            type: 'integer',
            example: 1,
            description: 'Current task version for Optimistic Concurrency Control (returns 409 on mismatch)',
          },
        },
      },
    },
  },
  paths: {
    '/health': {
      get: {
        tags: ['System'],
        summary: 'Service Liveness & Health Check',
        responses: {
          '200': { description: 'Service healthy' },
        },
      },
    },
    '/api/v1/auth/login': {
      post: {
        tags: ['Auth'],
        summary: 'Authenticate user and issue JWT access + refresh tokens',
        requestBody: {
          required: true,
          content: {
            'application/json': {
              schema: {
                type: 'object',
                required: ['email', 'password'],
                properties: {
                  email: { type: 'string', example: 'owner@acme.com' },
                  password: { type: 'string', example: 'Pass@1234' },
                },
              },
            },
          },
        },
        responses: {
          '200': { description: 'JWT tokens & user memberships returned' },
          '401': { description: 'Invalid credentials' },
        },
      },
    },
    '/api/v1/projects': {
      get: {
        tags: ['Projects'],
        summary: 'List tenant-scoped projects (paginated)',
        security: [{ BearerAuth: [] }],
        parameters: [{ $ref: '#/components/parameters/OrganizationHeader' }],
        responses: {
          '200': { description: 'List of projects for active organization' },
          '403': { description: 'Cross-tenant access denied' },
        },
      },
    },
    '/api/v1/tasks/{taskId}': {
      patch: {
        tags: ['Tasks'],
        summary: 'Update task with Optimistic Concurrency Control (version / If-Match)',
        security: [{ BearerAuth: [] }],
        parameters: [
          { $ref: '#/components/parameters/OrganizationHeader' },
          { name: 'taskId', in: 'path', required: true, schema: { type: 'string', format: 'uuid' } },
        ],
        requestBody: {
          required: true,
          content: {
            'application/json': {
              schema: { $ref: '#/components/schemas/TaskUpdateRequest' },
            },
          },
        },
        responses: {
          '200': { description: 'Task updated and version incremented' },
          '409': { description: 'Version conflict — task was modified by another user' },
        },
      },
    },
    '/api/v1/integrations/webhooks/provider': {
      post: {
        tags: ['Integrations & Webhooks'],
        summary: 'Idempotent HMAC-SHA256 verified webhook receiver',
        parameters: [
          {
            name: 'x-webhook-signature',
            in: 'header',
            required: true,
            schema: { type: 'string' },
          },
        ],
        responses: {
          '200': { description: 'Processed or duplicate_ignored' },
          '401': { description: 'Invalid HMAC signature' },
        },
      },
    },
  },
};