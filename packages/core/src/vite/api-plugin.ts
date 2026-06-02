import type { Plugin } from 'vite';
import { resumeRoutes } from './routes/resumes.ts';
import { commentRoutes } from './routes/comments.ts';
import { folderRoutes } from './routes/folders.ts';

export type ApiPluginOptions = {
  userCwd: string;
  resumesDir: string;
};

export function apiPlugin(opts: ApiPluginOptions): Plugin {
  return {
    name: 'open-resume:api',
    configureServer(server) {
      resumeRoutes(server, opts);
      commentRoutes(server, opts);
      folderRoutes(server, opts);
    },
  };
}
