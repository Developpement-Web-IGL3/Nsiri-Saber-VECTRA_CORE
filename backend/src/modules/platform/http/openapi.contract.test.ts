import assert from 'node:assert/strict';
import { test } from 'node:test';

process.env['DATABASE_URL'] ??= 'postgresql://vectra:test@localhost:5432/vectra_test';
process.env['JWT_SECRET'] ??= 'unit-test-secret-with-at-least-32-characters';
process.env['FRONTEND_ORIGIN'] ??= 'http://localhost:4200';

const { app } = await import('../../../app.js');
const { openApiDocument } = await import('./openapi.js');

type RouteLayer = {
  rawPath?: string;
  route?: { path: string | string[]; methods: Record<string, boolean> };
  handle?: { stack?: RouteLayer[] };
};

function toOpenApiPath(path: string): string {
  return path.replace(/:([A-Za-z0-9_]+)/g, '{$1}');
}

function registeredOperations(): Array<{ method: string; path: string }> {
  const stack = (app as unknown as { router: { stack: RouteLayer[] } }).router.stack;
  const operations: Array<{ method: string; path: string }> = [];
  for (const layer of stack) {
    if (layer.route) {
      const directPath = Array.isArray(layer.route.path) ? layer.route.path : [layer.route.path];
      for (const path of directPath) {
        for (const [method, enabled] of Object.entries(layer.route.methods)) {
          if (enabled) operations.push({ method, path: toOpenApiPath(path) });
        }
      }
      continue;
    }
    for (const child of layer.handle?.stack ?? []) {
      if (!child.route || typeof layer.rawPath !== 'string') continue;
      const childPaths = Array.isArray(child.route.path) ? child.route.path : [child.route.path];
      for (const childPath of childPaths) {
        const joined =
          childPath === '/'
            ? layer.rawPath
            : `${layer.rawPath.replace(/\/$/, '')}/${childPath.replace(/^\//, '')}`;
        for (const [method, enabled] of Object.entries(child.route.methods)) {
          if (enabled) operations.push({ method, path: toOpenApiPath(joined) });
        }
      }
    }
  }
  return operations;
}

test('OpenAPI documents every registered Express route and its safe server-error fallback', () => {
  const paths = openApiDocument.paths as Record<
    string,
    Record<string, { responses?: Record<string, unknown> }>
  >;
  const missing: string[] = [];
  for (const { method, path } of registeredOperations()) {
    const operation = paths[path]?.[method];
    if (!operation) {
      missing.push(`${method.toUpperCase()} ${path}`);
      continue;
    }
    assert.ok(
      operation.responses?.default,
      `Missing default error response for ${method.toUpperCase()} ${path}`,
    );
  }
  assert.deepEqual(missing, []);
  assert.ok(paths['/swagger']?.get, 'Swagger UI route must be discoverable in the API document');
  assert.ok(
    paths['/swagger.json']?.get,
    'OpenAPI JSON route must be discoverable in the API document',
  );
});

test('health response contract lists both availability outcomes', () => {
  const health = openApiDocument.paths['/health/'] as {
    get: { responses: Record<string, { content?: unknown }> };
  };
  assert.ok(health.get.responses['200']?.content);
  assert.ok(health.get.responses['503']?.content);
});
