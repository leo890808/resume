import { existsSync } from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import type { InlineConfig } from 'vite';
import { apiPlugin } from './api-plugin.ts';
import { loadUserConfig, type OpenResumeConfig, openResumePlugin } from './open-resume-plugin.ts';

function findPackageRoot(fromFile: string): string {
  let dir = path.dirname(fromFile);
  while (dir !== path.dirname(dir)) {
    if (existsSync(path.join(dir, 'package.json'))) return dir;
    dir = path.dirname(dir);
  }
  throw new Error(`Could not find package.json walking up from ${fromFile}`);
}

const PKG_ROOT = findPackageRoot(fileURLToPath(import.meta.url));

export type CreateViteConfigOptions = {
  userCwd: string;
  config?: OpenResumeConfig;
  mode?: 'serve' | 'build';
};

export async function createViteConfig(opts: CreateViteConfigOptions): Promise<InlineConfig> {
  const userCwd = path.resolve(opts.userCwd);
  const config = opts.config ?? (await loadUserConfig(userCwd));
  const resumesDir = config.resumesDir ?? 'resumes';
  const themesDir = config.themesDir ?? 'themes';
  const assetsDir = config.assetsDir ?? 'assets';
  const resumesAbs = path.resolve(userCwd, resumesDir);
  const themesAbs = path.resolve(userCwd, themesDir);
  const assetsAbs = path.resolve(userCwd, assetsDir);

  return {
    configFile: false,
    envDir: userCwd,
    plugins: [
      openResumePlugin({ userCwd, config }),
      apiPlugin({ userCwd, resumesDir }),
    ],
    resolve: {
      alias: {
        '@assets': assetsAbs,
      },
    },
    server: {
      port: config.port ?? 6010,
      fs: {
        allow: [
          PKG_ROOT,
          userCwd,
          resumesAbs,
          themesAbs,
          assetsAbs,
        ],
      },
    },
    build: {
      outDir: path.resolve(userCwd, 'dist'),
      emptyOutDir: true,
    },
  };
}
