import { readdirSync, readFileSync } from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { createRequire } from 'node:module';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '../..');
const require = createRequire(import.meta.url);
const ts = require('typescript');

function walk(directory, predicate = () => true) {
  return readdirSync(directory, { withFileTypes: true }).flatMap((entry) => {
    const target = path.join(directory, entry.name);
    if (entry.isDirectory()) return walk(target, predicate);
    return predicate(target) ? [target] : [];
  });
}

function resolveSourceImport(importer, specifier) {
  if (!specifier.startsWith('.')) return undefined;
  const base = path.resolve(path.dirname(importer), specifier.replace(/\.js$/, '.ts'));
  return [base, `${base}.ts`, path.join(base, 'index.ts')].find((candidate) => {
    try {
      return readFileSync(candidate).length >= 0;
    } catch {
      return false;
    }
  });
}

export function findCycles(graph) {
  const state = new Map();
  const stack = [];
  const cycles = [];
  const signatures = new Set();

  function visit(node) {
    state.set(node, 1);
    stack.push(node);
    for (const dependency of graph.get(node) ?? []) {
      if (!graph.has(dependency)) continue;
      if (!state.has(dependency)) visit(dependency);
      else if (state.get(dependency) === 1) {
        const cycle = stack.slice(stack.indexOf(dependency)).concat(dependency);
        const members = cycle.slice(0, -1);
        const canonical = [...members].sort().join('\0');
        if (!signatures.has(canonical)) {
          signatures.add(canonical);
          cycles.push(cycle);
        }
      }
    }
    stack.pop();
    state.set(node, 2);
  }

  for (const node of graph.keys()) if (!state.has(node)) visit(node);
  return cycles;
}

export function findSqliteViolations(files, manifests) {
  const violations = [];
  const forbiddenNames = ['sqlite', 'better-sqlite', 'sqlite3', 'sql.js'];
  for (const [manifestPath, manifest] of Object.entries(manifests)) {
    const packageNames = new Set([
      ...Object.keys(manifest.dependencies ?? {}),
      ...Object.keys(manifest.devDependencies ?? {}),
      ...Object.keys(manifest.packages ?? {}),
    ]);
    for (const packageName of packageNames) {
      if (forbiddenNames.some((name) => packageName.toLowerCase().includes(name))) {
        violations.push(`${manifestPath}: SQLite package ${packageName}`);
      }
    }
  }

  const patterns = [
    new RegExp(['provider', '\\s*=\\s*[\'\\"]', 'sqlite', '[\'\\"]'].join(''), 'i'),
    new RegExp(['better', '-sqlite', '|sqlite3|sql\\.js'].join(''), 'i'),
    new RegExp(['sqlite', '\\s*:', '|file:.*\\.db'].join(''), 'i'),
  ];
  for (const file of files) {
    const content = readFileSync(file, 'utf8');
    if (patterns.some((pattern) => pattern.test(content))) violations.push(file);
  }
  return violations;
}

function collectBackendGraph() {
  const sourceRoot = path.join(root, 'backend', 'src');
  const sourceFiles = walk(
    sourceRoot,
    (file) => file.endsWith('.ts') && !file.includes(`${path.sep}generated${path.sep}`),
  );
  const graph = new Map(sourceFiles.map((file) => [file, new Set()]));
  for (const file of sourceFiles) {
    const source = ts.createSourceFile(
      file,
      readFileSync(file, 'utf8'),
      ts.ScriptTarget.Latest,
      true,
    );
    for (const statement of source.statements) {
      const specifier =
        ts.isImportDeclaration(statement) || ts.isExportDeclaration(statement)
          ? statement.moduleSpecifier
          : undefined;
      if (specifier && ts.isStringLiteral(specifier)) {
        const resolved = resolveSourceImport(file, specifier.text);
        if (resolved && graph.has(resolved)) graph.get(file).add(resolved);
      }
      if (
        ts.isCallExpression(statement) &&
        statement.expression.kind === ts.SyntaxKind.ImportKeyword &&
        statement.arguments[0] &&
        ts.isStringLiteral(statement.arguments[0])
      ) {
        const resolved = resolveSourceImport(file, statement.arguments[0].text);
        if (resolved && graph.has(resolved)) graph.get(file).add(resolved);
      }
    }
  }
  return { graph, sourceFiles };
}

export function checkAngularRules() {
  const frontend = path.join(root, 'frontend');
  const sourceRoot = path.join(frontend, 'src');
  const sourceFiles = walk(sourceRoot, (file) => file.endsWith('.ts') || file.endsWith('.html'));
  const packageJson = JSON.parse(readFileSync(path.join(frontend, 'package.json'), 'utf8'));
  return analyzeAngularSources(sourceFiles, packageJson);
}

export function analyzeAngularSources(sourceFiles, packageJson) {
  const violations = [];
  const dependencies = {
    ...packageJson.dependencies,
    ...packageJson.devDependencies,
  };
  const alternativeRouters = Object.keys(dependencies).filter((name) =>
    [
      'react-router',
      'react-router-dom',
      'vue-router',
      '@reach/router',
      '@tanstack/router',
      '@tanstack/react-router',
      'wouter',
    ].includes(name),
  );
  for (const router of alternativeRouters)
    violations.push(`frontend/package.json: forbidden router ${router}`);

  for (const file of sourceFiles.filter((entry) => entry.endsWith('.ts'))) {
    const text = readFileSync(file, 'utf8');
    const source = ts.createSourceFile(file, text, ts.ScriptTarget.Latest, true);
    let isComponent = false;
    function visit(node) {
      if (ts.isDecorator(node) && ts.isCallExpression(node.expression)) {
        const name = node.expression.expression.getText(source);
        if (name === 'Component') isComponent = true;
      }
      ts.forEachChild(node, visit);
    }
    visit(source);
    if (isComponent && /from\s+['"]@angular\/common\/http['"]/.test(text)) {
      violations.push(`${path.relative(root, file)}: component imports HttpClient directly`);
    }
    if (isComponent && /\b(?:fetch|axios)\s*\(/.test(text)) {
      violations.push(`${path.relative(root, file)}: component makes a direct HTTP request`);
    }
    if (/@NgModule\s*\(/.test(text))
      violations.push(`${path.relative(root, file)}: NgModule found`);
    if (/standalone\s*:\s*false/.test(text))
      violations.push(`${path.relative(root, file)}: non-standalone component found`);
  }
  for (const file of sourceFiles.filter((entry) => entry.endsWith('.ts'))) {
    const text = readFileSync(file, 'utf8');
    if (/\bwindow\s*\.\s*location\s*(?:\.|=)|\bdocument\s*\.\s*location\s*(?:\.|=)/.test(text)) {
      violations.push(`${path.relative(root, file)}: browser-location navigation found`);
    }
  }
  return violations;
}

export function analyzeBackendArchitecture(graph, sourceFiles) {
  const violations = [];
  const modulesRoot = path.join(root, 'backend', 'src', 'modules');
  for (const file of sourceFiles) {
    const relative = path.relative(modulesRoot, file).split(path.sep);
    if (relative.length < 2) continue;
    const sourceModule = relative[0];
    const sourceLayer = relative[1];
    const dependencies = graph.get(file) ?? [];
    for (const dependency of dependencies) {
      const target = path.relative(modulesRoot, dependency).split(path.sep);
      if (target.length < 2 || target[0] === '..') continue;

      if (target[0] !== sourceModule && !(target.length === 2 && target[1] === 'index.ts')) {
        violations.push(
          `${path.relative(root, file)} imports another module's internals: ${path.relative(root, dependency)}; use its index.ts public API`,
        );
      }

      if (sourceModule === target[0] && sourceLayer === 'application' && target[1] === 'http') {
        violations.push(
          `${path.relative(root, file)} application layer imports HTTP: ${path.relative(root, dependency)}`,
        );
      }

      if (sourceLayer === 'domain' && (target[0] !== sourceModule || target[1] !== 'domain')) {
        violations.push(
          `${path.relative(root, file)} domain imports outside its module domain: ${path.relative(root, dependency)}`,
        );
      }
    }
  }
  return violations;
}

export function runQualityGates() {
  const failures = [];
  const { graph, sourceFiles } = collectBackendGraph();
  for (const cycle of findCycles(graph))
    failures.push(
      `backend import cycle: ${cycle.map((file) => path.relative(root, file)).join(' -> ')}`,
    );
  failures.push(...analyzeBackendArchitecture(graph, sourceFiles));
  failures.push(...checkAngularRules());

  const manifests = {};
  for (const app of ['frontend', 'backend']) {
    const manifestPath = path.join(root, app, 'package.json');
    const lockPath = path.join(root, app, 'package-lock.json');
    manifests[`${app}/package.json`] = JSON.parse(readFileSync(manifestPath, 'utf8'));
    manifests[`${app}/package-lock.json`] = JSON.parse(readFileSync(lockPath, 'utf8'));
  }
  const sqliteFiles = [
    ...walk(path.join(root, 'backend', 'src'), (file) => file.endsWith('.ts')),
    ...walk(
      path.join(root, 'frontend', 'src'),
      (file) => file.endsWith('.ts') || file.endsWith('.html'),
    ),
    path.join(root, 'backend', 'prisma', 'schema.prisma'),
    path.join(root, 'backend', 'prisma.config.ts'),
    path.join(root, 'docker-compose.yml'),
  ];
  failures.push(...findSqliteViolations(sqliteFiles, manifests));
  if (failures.length) {
    console.error(
      `Quality architecture gates failed (${failures.length}):\n- ${failures.join('\n- ')}`,
    );
    return false;
  }
  console.info(
    `Quality architecture gates passed: ${graph.size} backend files, no import cycles, Angular policy and PostgreSQL-only checks.`,
  );
  return true;
}

if (process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  process.exitCode = runQualityGates() ? 0 : 1;
}
