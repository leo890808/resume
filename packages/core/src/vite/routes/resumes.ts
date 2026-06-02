import fs from 'node:fs';
import path from 'node:path';
import type { ViteDevServer } from 'vite';
import { json, readBody } from './context.ts';

export function resumeRoutes(server: ViteDevServer, opts: { userCwd: string; resumesDir: string }) {
  const { userCwd, resumesDir } = opts;
  const resumesAbs = path.resolve(userCwd, resumesDir);

  server.middlewares.use('/__save-resume', async (req, res) => {
    if (req.method !== 'POST') { json(res, { error: 'Method not allowed' }, 405); return; }
    try {
      const body = await readBody(req);
      const { resumeId, data } = JSON.parse(body);
      const filePath = path.join(resumesAbs, resumeId, 'data.ts');
      const ts = `import type { ResumeData } from "@open-resume/core";\n\nexport const defaultData: ResumeData = ${JSON.stringify(data, null, 2)};\n`;
      fs.writeFileSync(filePath, ts, 'utf-8');
      json(res, { ok: true });
    } catch (e) { json(res, { error: String(e) }, 500); }
  });

  server.middlewares.use('/__save-styles', async (req, res) => {
    if (req.method !== 'POST') { json(res, { error: 'Method not allowed' }, 405); return; }
    try {
      const body = await readBody(req);
      const { resumeId, overrides } = JSON.parse(body);
      const filePath = path.join(resumesAbs, resumeId, 'style-overrides.json');
      fs.writeFileSync(filePath, JSON.stringify(overrides, null, 2), 'utf-8');
      json(res, { ok: true });
    } catch (e) { json(res, { error: String(e) }, 500); }
  });

  server.middlewares.use('/__load-resume', async (req, res) => {
    try {
      const url = new URL(req.url ?? '', `http://${req.headers.host}`);
      const resumeId = url.searchParams.get('resumeId');
      if (!resumeId) { json(res, { error: 'Missing resumeId' }, 400); return; }
      const filePath = path.join(resumesAbs, resumeId, 'data.ts');
      if (!fs.existsSync(filePath)) { json(res, { error: 'Resume not found' }, 404); return; }
      const content = fs.readFileSync(filePath, 'utf-8');
      const startIdx = content.indexOf('{', content.indexOf('='));
      if (startIdx === -1) { json(res, { error: 'Failed to parse data.ts' }, 500); return; }
      let depth = 0;
      let inString = false;
      let endIdx = startIdx;
      for (let i = startIdx; i < content.length; i++) {
        const ch = content[i];
        if (inString) { if (ch === '\\') { i++; continue; } if (ch === '"') inString = false; continue; }
        if (ch === '"') { inString = true; continue; }
        if (ch === '{') depth++;
        else if (ch === '}') { depth--; if (depth === 0) { endIdx = i + 1; break; } }
      }
      res.setHeader('Cache-Control', 'no-store, no-cache, must-revalidate, proxy-revalidate');
      res.setHeader('Pragma', 'no-cache');
      res.setHeader('Expires', '0');
      res.end(content.slice(startIdx, endIdx));
    } catch (e) { json(res, { error: String(e) }, 500); }
  });

  server.middlewares.use('/__duplicate-resume', async (req, res) => {
    if (req.method !== 'POST') { json(res, { error: 'Method not allowed' }, 405); return; }
    try {
      const body = await readBody(req);
      const { sourceId, newId, name } = JSON.parse(body);
      const sourceDir = path.join(resumesAbs, sourceId);
      const targetDir = path.join(resumesAbs, newId);
      if (!fs.existsSync(sourceDir)) { json(res, { error: 'Source resume not found' }, 404); return; }
      if (fs.existsSync(targetDir)) { json(res, { error: 'Resume ID already exists' }, 409); return; }
      fs.cpSync(sourceDir, targetDir, { recursive: true });
      if (name) {
        const dataPath = path.join(targetDir, 'data.ts');
        const content = fs.readFileSync(dataPath, 'utf-8');
        const startIdx = content.indexOf('{', content.indexOf('='));
        let depth = 0;
        let inString = false;
        let endIdx = startIdx;
        for (let i = startIdx; i < content.length; i++) {
          const ch = content[i];
          if (inString) { if (ch === '\\') { i++; continue; } if (ch === '"') inString = false; continue; }
          if (ch === '"') { inString = true; continue; }
          if (ch === '{') depth++;
          else if (ch === '}') { depth--; if (depth === 0) { endIdx = i + 1; break; } }
        }
        const jsonData = JSON.parse(content.slice(startIdx, endIdx));
        jsonData.name = name;
        const ts = `import type { ResumeData } from "@open-resume/core";\n\nexport const defaultData: ResumeData = ${JSON.stringify(jsonData, null, 2)};\n`;
        fs.writeFileSync(dataPath, ts, 'utf-8');
      }
      json(res, { ok: true, id: newId });
    } catch (e) { json(res, { error: String(e) }, 500); }
  });

  server.middlewares.use('/__load-styles', async (req, res) => {
    try {
      const url = new URL(req.url ?? '', `http://${req.headers.host}`);
      const resumeId = url.searchParams.get('resumeId');
      if (!resumeId) { json(res, { error: 'Missing resumeId' }, 400); return; }
      const filePath = path.join(resumesAbs, resumeId, 'style-overrides.json');
      if (!fs.existsSync(filePath)) { json(res, {}); return; }
      const content = fs.readFileSync(filePath, 'utf-8');
      res.end(content);
    } catch (e) { json(res, { error: String(e) }, 500); }
  });
}
