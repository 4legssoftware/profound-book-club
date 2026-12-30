import { existsSync } from 'fs';
import { spawnSync } from 'node:child_process';
import { join } from 'path';

export function distIsReady(distDir: string): boolean {
  return existsSync(join(distDir, 'index.html'));
}

export function ensureDist(root: string, distDir: string): void {
  if (distIsReady(distDir)) {
    return;
  }

  const build = spawnSync('pnpm', ['run', 'build'], {
    cwd: root,
    encoding: 'utf8',
    env: process.env,
  });

  if (build.status !== 0) {
    throw new Error(build.stderr || build.stdout || 'pnpm run build failed');
  }

  if (!distIsReady(distDir)) {
    throw new Error(`pnpm run build finished without writing ${join(distDir, 'index.html')}`);
  }
}
