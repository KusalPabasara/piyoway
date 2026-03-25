import fs from 'node:fs';
import path from 'node:path';
import { spawn } from 'node:child_process';

function parseEnvFile(content) {
  const env = {};

  for (const rawLine of content.split(/\r?\n/)) {
    const line = rawLine.trim();
    if (!line || line.startsWith('#')) continue;

    const separatorIndex = line.indexOf('=');
    if (separatorIndex === -1) continue;

    const key = line.slice(0, separatorIndex).trim();
    let value = line.slice(separatorIndex + 1).trim();

    if (
      (value.startsWith('"') && value.endsWith('"')) ||
      (value.startsWith("'") && value.endsWith("'"))
    ) {
      value = value.slice(1, -1);
    }

    env[key] = value;
  }

  return env;
}

const [, , envFileArg, separator, ...command] = process.argv;

if (!envFileArg || separator !== '--' || command.length === 0) {
  console.error('Usage: node scripts/with-env.mjs <env-file> -- <command> [args...]');
  process.exit(1);
}

const envPath = path.resolve(process.cwd(), envFileArg);

if (!fs.existsSync(envPath)) {
  console.error(`Env file not found: ${envPath}`);
  process.exit(1);
}

const envFile = fs.readFileSync(envPath, 'utf8');
const parsed = parseEnvFile(envFile);

const mergedEnv = {
  ...process.env,
  ...parsed,
};

const pathKey = Object.keys(mergedEnv).find((key) => key.toLowerCase() === 'path') ?? 'Path';
const existingPath = mergedEnv[pathKey] ?? '';
const localBinPath = path.join(process.cwd(), 'node_modules', '.bin');
const workspaceBinPath = path.resolve(process.cwd(), '..', '..', 'node_modules', '.bin');
mergedEnv[pathKey] = [localBinPath, workspaceBinPath, existingPath].filter(Boolean).join(path.delimiter);

const child = spawn(command[0], command.slice(1), {
  stdio: 'inherit',
  shell: true,
  cwd: process.cwd(),
  shell: process.platform === 'win32',
  env: mergedEnv,
});

child.on('error', (err) => {
  if (err && err.code === 'ENOENT') {
    console.error(`Failed to execute command: ${command.join(' ')}`);
    console.error('Executable was not found in PATH for this process.');
  } else {
    console.error('Failed to execute command with env profile.', err);
  }
  process.exit(1);
});

child.on('exit', (code, signal) => {
  if (signal) {
    process.kill(process.pid, signal);
    return;
  }
  process.exit(code ?? 1);
});
