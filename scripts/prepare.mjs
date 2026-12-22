import { spawnSync } from 'node:child_process';
import { realpathSync } from 'node:fs';
import { fileURLToPath } from 'node:url';

const packageDir = realpathSync(fileURLToPath(new URL('..', import.meta.url)));
const initDir = process.env.INIT_CWD ? realpathSync(process.env.INIT_CWD) : packageDir;
const command = process.env.npm_command;

if (initDir === packageDir || command === 'pack' || command === 'publish') {
  process.exit(0);
}

const result = spawnSync('make', ['clean', 'build-assets', 'build-package'], {
  cwd: packageDir,
  stdio: 'inherit',
});

if (result.error) {
  console.error(
    `Building @18f/identity-design-system from git requires make and the package's devDependencies: ${result.error.message}`,
  );
  process.exit(1);
}

process.exit(result.status ?? 1);
