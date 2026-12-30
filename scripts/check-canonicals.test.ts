import assert from 'node:assert/strict';
import { spawnSync } from 'node:child_process';
import { existsSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { describe, test } from 'node:test';
import { fileURLToPath } from 'node:url';

import { checkCanonicals } from './check-canonicals.js';

const root = join(dirname(fileURLToPath(import.meta.url)), '..');
const distDir = join(root, 'dist');

describe('built page canonical URLs', () => {
  test('every HTML page has exactly one prod trailing-slash canonical matching the sitemap', () => {
    if (!existsSync(distDir)) {
      const build = spawnSync('pnpm', ['run', 'build'], {
        cwd: root,
        encoding: 'utf8',
        env: process.env,
      });
      assert.equal(build.status, 0, build.stderr || build.stdout);
    }

    const failures = checkCanonicals(distDir);
    assert.deepEqual(failures, []);
  });
});
