import { execSync } from 'node:child_process';
import fs from 'node:fs';
import path from 'node:path';

const SCAN_DIRS = ['src', 'tests', 'docs', 'scripts'];
const SECRET_PATTERNS = [
  { name: 'Google API Key', regex: /AIza[0-9A-Za-z\-_]{35}/g },
  { name: 'Private Key Block', regex: /-----BEGIN (?:RSA |EC |OPENSSH )?PRIVATE KEY-----/g },
  { name: 'Hardcoded Bearer Token', regex: /Bearer\s+[A-Za-z0-9\-._~+/]{30,}=*/g },
];

function walkFiles(dirPath, collected = []) {
  if (!fs.existsSync(dirPath)) return collected;
  for (const entry of fs.readdirSync(dirPath, { withFileTypes: true })) {
    const fullPath = path.join(dirPath, entry.name);
    if (entry.isDirectory()) {
      walkFiles(fullPath, collected);
    } else if (entry.isFile()) {
      collected.push(fullPath);
    }
  }
  return collected;
}

function scanText(label, text, findings) {
  for (const { name, regex } of SECRET_PATTERNS) {
    regex.lastIndex = 0;
    if (regex.test(text)) {
      findings.push(`${label}: matched ${name}`);
    }
  }
}

const findings = [];

for (const dir of SCAN_DIRS) {
  for (const filePath of walkFiles(dir)) {
    const content = fs.readFileSync(filePath, 'utf8');
    scanText(filePath, content, findings);
  }
}

try {
  const stagedDiff = execSync('git diff --cached', {
    encoding: 'utf8',
    stdio: ['ignore', 'pipe', 'ignore'],
  });
  if (stagedDiff) {
    scanText('git diff --cached', stagedDiff, findings);
  }
} catch {
  // Repo may not be initialized yet; workspace scan above still applies.
}

if (findings.length > 0) {
  console.error('SECRET AUDIT FAILED:');
  for (const finding of findings) {
    console.error(`  - ${finding}`);
  }
  process.exit(1);
}

console.log('SECRET AUDIT PASSED: Zero leaked credentials detected.');
