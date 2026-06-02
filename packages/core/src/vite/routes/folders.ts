import fs from 'node:fs';
import path from 'node:path';
import type { ViteDevServer } from 'vite';
import { json, readBody } from './context.ts';

type FoldersManifest = {
  folders: Array<{ id: string; name: string }>;
  assignments: Record<string, string>;
};

function manifestFile(resumesAbs: string): string {
  return path.join(resumesAbs, '.folders.json');
}

function readManifest(resumesAbs: string): FoldersManifest {
  try {
    return JSON.parse(fs.readFileSync(manifestFile(resumesAbs), 'utf-8'));
  } catch {
    return { folders: [], assignments: {} };
  }
}

function writeManifest(resumesAbs: string, m: FoldersManifest) {
  fs.writeFileSync(manifestFile(resumesAbs), JSON.stringify(m, null, 2), 'utf-8');
}

let folderCounter = 0;

export function folderRoutes(server: ViteDevServer, opts: { userCwd: string; resumesDir: string }) {
  const { userCwd, resumesDir } = opts;
  const resumesAbs = path.resolve(userCwd, resumesDir);

  server.middlewares.use('/__folders', async (req, res) => {
    try {
      if (req.method === 'GET') {
        const manifest = readManifest(resumesAbs);
        json(res, manifest);
        return;
      }

      if (req.method === 'POST') {
        const body = JSON.parse(await readBody(req));
        const { name } = body;
        if (!name) { json(res, { error: 'Missing name' }, 400); return; }
        const manifest = readManifest(resumesAbs);
        const id = `f-${Date.now().toString(36)}-${++folderCounter}`;
        manifest.folders.push({ id, name });
        writeManifest(resumesAbs, manifest);
        json(res, { id, name });
        return;
      }

      if (req.method === 'PATCH') {
        const url = new URL(req.url ?? '', `http://${req.headers.host}`);
        const folderId = url.searchParams.get('id');
        if (!folderId) { json(res, { error: 'Missing folder id' }, 400); return; }
        const body = JSON.parse(await readBody(req));
        const manifest = readManifest(resumesAbs);
        const folder = manifest.folders.find((f) => f.id === folderId);
        if (!folder) { json(res, { error: 'Folder not found' }, 404); return; }
        if (body.name) folder.name = body.name;
        writeManifest(resumesAbs, manifest);
        json(res, { ok: true });
        return;
      }

      if (req.method === 'DELETE') {
        const url = new URL(req.url ?? '', `http://${req.headers.host}`);
        const folderId = url.searchParams.get('id');
        if (!folderId) { json(res, { error: 'Missing folder id' }, 400); return; }
        const manifest = readManifest(resumesAbs);
        manifest.folders = manifest.folders.filter((f) => f.id !== folderId);
        for (const [resumeId, fid] of Object.entries(manifest.assignments)) {
          if (fid === folderId) delete manifest.assignments[resumeId];
        }
        writeManifest(resumesAbs, manifest);
        json(res, { ok: true });
        return;
      }

      // PUT /assign — assign a resume to a folder
      if (req.method === 'PUT') {
        const url = new URL(req.url ?? '', `http://${req.headers.host}`);
        if (url.pathname.endsWith('/assign')) {
          const body = JSON.parse(await readBody(req));
          const { resumeId, folderId } = body;
          if (!resumeId) { json(res, { error: 'Missing resumeId' }, 400); return; }
          const manifest = readManifest(resumesAbs);
          if (folderId) {
            manifest.assignments[resumeId] = folderId;
          } else {
            delete manifest.assignments[resumeId];
          }
          writeManifest(resumesAbs, manifest);
          json(res, { ok: true });
          return;
        }
      }

      json(res, { error: 'Method not allowed' }, 405);
    } catch (e) { json(res, { error: String(e) }, 500); }
  });
}
