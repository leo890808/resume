import { existsSync } from 'node:fs';
import fs from 'node:fs/promises';
import path from 'node:path';
import { type Plugin, loadConfigFromFile } from 'vite';
import type { OpenResumeConfig } from '../config.ts';

export type { OpenResumeConfig };

export type OpenResumePluginOptions = {
  userCwd: string;
  config: OpenResumeConfig;
};

const CONFIG_FILE = 'open-resume.config.ts';
const CONFIG_VMOD = 'virtual:open-resume/config';
const FOLDERS_VMOD = 'virtual:open-resume/folders';

function resolved(id: string): string {
  return `\0${id}`;
}

export function openResumePlugin(opts: OpenResumePluginOptions): Plugin {
  const { userCwd, config } = opts;
  const resumesDir = config.resumesDir ?? 'resumes';
  const resumesAbs = path.resolve(userCwd, resumesDir);

  return {
    name: 'open-resume',
    resolveId(id) {
      if (id === CONFIG_VMOD) return resolved(CONFIG_VMOD);
      if (id === FOLDERS_VMOD) return resolved(FOLDERS_VMOD);
      return null;
    },
    async load(id) {
      if (id === resolved(CONFIG_VMOD)) {
        const userBuild = config.build ?? {};
        const buildResolved = {
          showResumeBrowser: userBuild.showResumeBrowser ?? true,
          showResumeUi: userBuild.showResumeUi ?? true,
        };
        const resolvedConfig = { ...config, build: buildResolved };
        return `export default ${JSON.stringify(resolvedConfig)};\n`;
      }
      if (id === resolved(FOLDERS_VMOD)) {
        const manifestPath = path.join(resumesAbs, '.folders.json');
        try {
          const raw = await fs.readFile(manifestPath, 'utf8');
          return `export default ${raw};\n`;
        } catch {
          return `export default { folders: [], assignments: {} };\n`;
        }
      }
      return null;
    },
  };
}

export async function loadUserConfig(userCwd: string): Promise<OpenResumeConfig> {
  const file = path.join(userCwd, CONFIG_FILE);
  if (!existsSync(file)) return {};
  const loaded = await loadConfigFromFile(
    { command: 'serve', mode: 'development' },
    file,
    userCwd,
    'silent',
  );
  return (loaded?.config ?? {}) as OpenResumeConfig;
}
