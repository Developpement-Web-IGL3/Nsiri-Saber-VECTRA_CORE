import assert from 'node:assert/strict';
import { mkdtempSync, rmSync, writeFileSync } from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { test } from 'node:test';
import {
  analyzeAngularSources,
  analyzeBackendArchitecture,
  findCycles,
  findSqliteViolations,
} from './quality-gates.mjs';

test('dependency graph check accepts acyclic modules', () => {
  const graph = new Map([
    ['domain', new Set()],
    ['application', new Set(['domain'])],
    ['http', new Set(['application'])],
  ]);
  assert.deepEqual(findCycles(graph), []);
});

test('dependency graph check reports a module cycle', () => {
  const graph = new Map([
    ['team', new Set(['identity'])],
    ['identity', new Set(['team'])],
  ]);
  assert.deepEqual(findCycles(graph), [['team', 'identity', 'team']]);
});

test('module boundary gate requires public APIs for cross-module dependencies', () => {
  const source = path.resolve('src/modules/countries/http/country.routes.ts');
  const internal = path.resolve('src/modules/warehouses/application/warehouse.service.ts');
  const publicApi = path.resolve('src/modules/warehouses/index.ts');
  const sourceFiles = [source];

  assert.match(
    analyzeBackendArchitecture(new Map([[source, new Set([internal])]]), sourceFiles)[0] ?? '',
    /use its index\.ts public API/,
  );
  assert.deepEqual(
    analyzeBackendArchitecture(new Map([[source, new Set([publicApi])]]), sourceFiles),
    [],
  );
});

test('module boundary gate rejects application dependencies on HTTP', () => {
  const application = path.resolve('src/modules/identity/application/identity.service.ts');
  const http = path.resolve('src/modules/identity/http/auth.middleware.ts');
  const violations = analyzeBackendArchitecture(new Map([[application, new Set([http])]]), [
    application,
  ]);
  assert.match(violations[0] ?? '', /application layer imports HTTP/);
});

test('database gate rejects SQLite packages and datasource configuration', () => {
  const directory = mkdtempSync(path.join(os.tmpdir(), 'vectra-quality-gate-'));
  try {
    const config = path.join(directory, 'database-config.txt');
    writeFileSync(config, 'datasource db { provider = "sqlite" }');
    const violations = findSqliteViolations([config], {
      'package.json': { dependencies: { 'better-sqlite3': '1.0.0' } },
    });
    assert.equal(violations.length, 2);
  } finally {
    rmSync(directory, { recursive: true, force: true });
  }
});

test('Angular source gate rejects direct HTTP and alternative router usage', () => {
  const directory = mkdtempSync(path.join(os.tmpdir(), 'vectra-angular-gate-'));
  try {
    const component = path.join(directory, 'example.component.ts');
    writeFileSync(
      component,
      `import { Component } from '@angular/core';
import { HttpClient } from '@angular/common/http';
@Component({ selector: 'app-example', template: '' })
export class ExampleComponent { load(http: HttpClient) { return fetch('/api/items'); } }
`,
    );
    const violations = analyzeAngularSources([component], {
      dependencies: { '@angular/router': '22.0.0', 'react-router': '1.0.0' },
    });
    assert.equal(violations.length, 3);
  } finally {
    rmSync(directory, { recursive: true, force: true });
  }
});

test('Angular source gate rejects legacy modules and browser-location navigation', () => {
  const directory = mkdtempSync(path.join(os.tmpdir(), 'vectra-angular-gate-'));
  try {
    const source = path.join(directory, 'legacy.component.ts');
    writeFileSync(
      source,
      `import { Component, NgModule } from '@angular/core';
@Component({ selector: 'app-legacy', standalone: false, template: '' })
export class LegacyComponent { navigate() { window.location.assign('/home'); } }
@NgModule({}) export class LegacyModule {}
`,
    );
    const violations = analyzeAngularSources([source], { dependencies: {} });
    assert.equal(violations.length, 3);
  } finally {
    rmSync(directory, { recursive: true, force: true });
  }
});
