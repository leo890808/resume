import fs from 'node:fs';
import path from 'node:path';
import type { ViteDevServer } from 'vite';
import { json, readBody } from './context.ts';

type Comment = {
  id: string;
  resumeId: string;
  elementPath: string | null;
  text: string;
  ts: string;
};

function commentsFile(resumesAbs: string, resumeId: string): string {
  return path.join(resumesAbs, resumeId, 'comments.json');
}

function readComments(resumesAbs: string, resumeId: string): Comment[] {
  const file = commentsFile(resumesAbs, resumeId);
  try {
    return JSON.parse(fs.readFileSync(file, 'utf-8'));
  } catch {
    return [];
  }
}

function writeComments(resumesAbs: string, resumeId: string, comments: Comment[]) {
  fs.writeFileSync(commentsFile(resumesAbs, resumeId), JSON.stringify(comments, null, 2), 'utf-8');
}

let commentCounter = 0;

export function commentRoutes(server: ViteDevServer, opts: { userCwd: string; resumesDir: string }) {
  const { userCwd, resumesDir } = opts;
  const resumesAbs = path.resolve(userCwd, resumesDir);

  server.middlewares.use('/__comments', async (req, res) => {
    try {
      const url = new URL(req.url ?? '', `http://${req.headers.host}`);
      const resumeId = url.searchParams.get('resumeId');
      if (!resumeId) { json(res, { error: 'Missing resumeId' }, 400); return; }

      if (req.method === 'GET') {
        const comments = readComments(resumesAbs, resumeId);
        json(res, comments);
        return;
      }

      if (req.method === 'POST') {
        const body = JSON.parse(await readBody(req));
        const { elementPath, text } = body;
        if (!text) { json(res, { error: 'Missing text' }, 400); return; }
        const comments = readComments(resumesAbs, resumeId);
        const comment: Comment = {
          id: `c-${Date.now().toString(36)}-${++commentCounter}`,
          resumeId,
          elementPath: elementPath ?? null,
          text,
          ts: new Date().toISOString(),
        };
        comments.push(comment);
        writeComments(resumesAbs, resumeId, comments);
        json(res, comment);
        return;
      }

      if (req.method === 'PATCH') {
        const commentId = url.searchParams.get('id');
        if (!commentId) { json(res, { error: 'Missing id' }, 400); return; }
        const body = JSON.parse(await readBody(req));
        if (!body.text) { json(res, { error: 'Missing text' }, 400); return; }
        let comments = readComments(resumesAbs, resumeId);
        const comment = comments.find((c) => c.id === commentId);
        if (!comment) { json(res, { error: 'Comment not found' }, 404); return; }
        comment.text = body.text;
        comment.ts = new Date().toISOString();
        writeComments(resumesAbs, resumeId, comments);
        json(res, comment);
        return;
      }

      if (req.method === 'PUT') {
        const commentId = url.searchParams.get('id');
        if (!commentId) { json(res, { error: 'Missing id' }, 400); return; }
        const body = JSON.parse(await readBody(req));
        if (!body.text) { json(res, { error: 'Missing text' }, 400); return; }
        let comments = readComments(resumesAbs, resumeId);
        const idx = comments.findIndex((c) => c.id === commentId);
        if (idx === -1) { json(res, { error: 'Comment not found' }, 404); return; }
        comments[idx] = {
          ...comments[idx],
          text: body.text,
          elementPath: body.elementPath ?? comments[idx].elementPath,
          ts: new Date().toISOString(),
        };
        writeComments(resumesAbs, resumeId, comments);
        json(res, comments[idx]);
        return;
      }

      if (req.method === 'DELETE') {
        const commentId = url.searchParams.get('id');
        if (!commentId) { json(res, { error: 'Missing id' }, 400); return; }
        let comments = readComments(resumesAbs, resumeId);
        comments = comments.filter((c) => c.id !== commentId);
        writeComments(resumesAbs, resumeId, comments);
        json(res, { ok: true });
        return;
      }

      json(res, { error: 'Method not allowed' }, 405);
    } catch (e) { json(res, { error: String(e) }, 500); }
  });
}
