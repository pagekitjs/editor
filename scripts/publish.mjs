import { execFileSync } from 'node:child_process';
import { mkdtempSync, readdirSync, readFileSync, rmSync, statSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join, resolve } from 'node:path';

const isDryRun = process.argv.includes('--dry-run');
const rootDir = resolve(import.meta.dirname, '..');
const workspaceRoots = ['packages', 'plugins'];

function getPublishablePackages() {
  const packages = [];

  for (const dir of workspaceRoots) {
    const base = join(rootDir, dir);
    for (const entry of readdirSync(base)) {
      const pkgDir = join(base, entry);
      if (!statSync(pkgDir).isDirectory()) continue;

      const pkgJsonPath = join(pkgDir, 'package.json');
      try {
        const pkg = JSON.parse(readFileSync(pkgJsonPath, 'utf8'));
        if (pkg.private || !pkg.name || !pkg.version) continue;
        packages.push({ name: pkg.name, version: pkg.version, dir: pkgDir });
      } catch {
        // Ignore directories without package.json
      }
    }
  }

  return packages;
}

function isAlreadyPublished(name, version) {
  try {
    const out = execFileSync('npm', ['view', `${name}@${version}`, 'version'], {
      stdio: ['ignore', 'pipe', 'ignore'],
      encoding: 'utf8',
    }).trim();
    return out === version;
  } catch {
    return false;
  }
}

function run(cmd, args, cwd = rootDir) {
  execFileSync(cmd, args, { cwd, stdio: 'inherit' });
}

const packages = getPublishablePackages();
const tempDir = mkdtempSync(join(tmpdir(), 'pagekit-pack-'));
let publishedCount = 0;

try {
  for (const pkg of packages) {
    if (isAlreadyPublished(pkg.name, pkg.version)) {
      console.log(`⏭️  Skipping ${pkg.name}@${pkg.version} (already published)`);
      continue;
    }

    console.log(`📦 Packing ${pkg.name}@${pkg.version} with bun (resolving workspace:* deps)...`);
    const tarballName = `${pkg.name.replace(/^@/, '').replace(/\//g, '-')}-${pkg.version}.tgz`;
    const tarballPath = join(tempDir, tarballName);

    run('bun', ['pm', 'pack', '--filename', tarballPath], pkg.dir);

    const publishArgs = ['publish', tarballPath, '--access', 'public'];
    // --provenance is enabled automatically in CI with OIDC Trusted Publishing
    if (process.env.GITHUB_ACTIONS === 'true') {
      publishArgs.push('--provenance');
    }
    if (isDryRun) {
      publishArgs.push('--dry-run');
    }

    console.log(`🚀 Publishing ${pkg.name}@${pkg.version} via npm Trusted Publishing...`);
    run('npm', publishArgs, rootDir);
    publishedCount++;
  }
} finally {
  rmSync(tempDir, { recursive: true, force: true });
}

if (!isDryRun && publishedCount > 0) {
  console.log('🏷️  Creating git tags via changeset tag...');
  run('bunx', ['changeset', 'tag'], rootDir);
}
