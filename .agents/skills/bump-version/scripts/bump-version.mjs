#!/usr/bin/env node
import fs from 'node:fs';
import path from 'node:path';

const args = process.argv.slice(2);
const dryRun = args.includes('--dry-run');
const targetArg = args.find((arg) => !arg.startsWith('-')) || 'patch';

const rootDir = process.cwd();
const pkgPath = path.join(rootDir, 'package.json');

if (!fs.existsSync(pkgPath)) {
  console.error('Error: package.json not found in', rootDir);
  process.exit(1);
}

const rawPkg = fs.readFileSync(pkgPath, 'utf8');
const pkg = JSON.parse(rawPkg);
const currentVersion = String(pkg.version || '0.0.0').trim();

const semverMatch = /^v?(\d+)\.(\d+)\.(\d+)$/.exec(currentVersion);
if (!semverMatch) {
  console.error(`Error: Current package.json version "${currentVersion}" is not valid X.Y.Z semver.`);
  process.exit(1);
}

let [, majorStr, minorStr, patchStr] = semverMatch;
let major = Number(majorStr);
let minor = Number(minorStr);
let patch = Number(patchStr);
let nextVersion;

if (targetArg === 'major') {
  nextVersion = `${major + 1}.0.0`;
} else if (targetArg === 'minor') {
  nextVersion = `${major}.${minor + 1}.0`;
} else if (targetArg === 'patch') {
  nextVersion = `${major}.${minor}.${patch + 1}`;
} else {
  const explicitMatch = /^v?(\d+)\.(\d+)\.(\d+)$/.exec(targetArg);
  if (!explicitMatch) {
    console.error(`Error: Invalid argument "${targetArg}". Use patch, minor, major, or X.Y.Z.`);
    process.exit(1);
  }
  nextVersion = `${explicitMatch[1]}.${explicitMatch[2]}.${explicitMatch[3]}`;
}

if (!dryRun) {
  pkg.version = nextVersion;
  const trailingNewline = rawPkg.endsWith('\n') ? '\n' : '';
  fs.writeFileSync(pkgPath, JSON.stringify(pkg, null, 2) + trailingNewline, 'utf8');
}

const modeLabel = dryRun ? ' [dry-run]' : '';
console.log(`Version bumped${modeLabel}: ${currentVersion} -> ${nextVersion}`);
