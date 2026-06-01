import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";
import tailwindcss from "@tailwindcss/vite";
import fs from "node:fs";
import path from "node:path";

function readBody(req: import("http").IncomingMessage): Promise<string> {
  return new Promise((resolve) => {
    let body = "";
    req.on("data", (chunk) => { body += chunk; });
    req.on("end", () => resolve(body));
  });
}

function persistPlugin() {
  return {
    name: "persist-plugin",
    configureServer(server: import("vite").ViteDevServer) {
      server.middlewares.use("/__save-resume", async (req, res) => {
        if (req.method !== "POST") {
          res.statusCode = 405;
          res.end("Method not allowed");
          return;
        }

        try {
          const body = await readBody(req);
          const { resumeId, data } = JSON.parse(body);
          const resumeDir = path.resolve(server.config.root, "resumes", resumeId);
          const filePath = path.join(resumeDir, "data.ts");

          const ts = `import type { ResumeData } from "@open-resume/core";\n\nexport const defaultData: ResumeData = ${JSON.stringify(data, null, 2)};\n`;

          fs.writeFileSync(filePath, ts, "utf-8");
          res.end(JSON.stringify({ ok: true }));
        } catch (e) {
          res.statusCode = 500;
          res.end(JSON.stringify({ error: String(e) }));
        }
      });

      server.middlewares.use("/__save-styles", async (req, res) => {
        if (req.method !== "POST") {
          res.statusCode = 405;
          res.end("Method not allowed");
          return;
        }

        try {
          const body = await readBody(req);
          const { resumeId, overrides } = JSON.parse(body);
          const resumeDir = path.resolve(server.config.root, "resumes", resumeId);
          const filePath = path.join(resumeDir, "style-overrides.json");

          fs.writeFileSync(filePath, JSON.stringify(overrides, null, 2), "utf-8");
          res.end(JSON.stringify({ ok: true }));
        } catch (e) {
          res.statusCode = 500;
          res.end(JSON.stringify({ error: String(e) }));
        }
      });

      server.middlewares.use("/__load-resume", async (req, res) => {
        try {
          const url = new URL(req.url ?? "", `http://${req.headers.host}`);
          const resumeId = url.searchParams.get("resumeId");
          if (!resumeId) {
            res.statusCode = 400;
            res.end(JSON.stringify({ error: "Missing resumeId" }));
            return;
          }

          const resumeDir = path.resolve(server.config.root, "resumes", resumeId);
          const filePath = path.join(resumeDir, "data.ts");

          if (!fs.existsSync(filePath)) {
            res.statusCode = 404;
            res.end(JSON.stringify({ error: "Resume not found" }));
            return;
          }

          const content = fs.readFileSync(filePath, "utf-8");
          const startIdx = content.indexOf("{", content.indexOf("="));
          if (startIdx === -1) {
            res.statusCode = 500;
            res.end(JSON.stringify({ error: "Failed to parse data.ts" }));
            return;
          }

          let depth = 0;
          let inString = false;
          let endIdx = startIdx;
          for (let i = startIdx; i < content.length; i++) {
            const ch = content[i];
            if (inString) {
              if (ch === "\\") { i++; continue; }
              if (ch === '"') inString = false;
              continue;
            }
            if (ch === '"') { inString = true; continue; }
            if (ch === "{") depth++;
            else if (ch === "}") {
              depth--;
              if (depth === 0) { endIdx = i + 1; break; }
            }
          }

          const json = content.slice(startIdx, endIdx);
          res.setHeader("Cache-Control", "no-store, no-cache, must-revalidate, proxy-revalidate");
          res.setHeader("Pragma", "no-cache");
          res.setHeader("Expires", "0");
          res.end(json);
        } catch (e) {
          res.statusCode = 500;
          res.end(JSON.stringify({ error: String(e) }));
        }
      });

      server.middlewares.use("/__duplicate-resume", async (req, res) => {
        if (req.method !== "POST") {
          res.statusCode = 405;
          res.end("Method not allowed");
          return;
        }

        try {
          const body = await readBody(req);
          const { sourceId, newId, name } = JSON.parse(body);
          const resumesDir = path.resolve(server.config.root, "resumes");
          const sourceDir = path.join(resumesDir, sourceId);
          const targetDir = path.join(resumesDir, newId);

          if (!fs.existsSync(sourceDir)) {
            res.statusCode = 404;
            res.end(JSON.stringify({ error: "Source resume not found" }));
            return;
          }

          if (fs.existsSync(targetDir)) {
            res.statusCode = 409;
            res.end(JSON.stringify({ error: "Resume ID already exists" }));
            return;
          }

          fs.cpSync(sourceDir, targetDir, { recursive: true });

          if (name) {
            const dataPath = path.join(targetDir, "data.ts");
            const content = fs.readFileSync(dataPath, "utf-8");
            const startIdx = content.indexOf("{", content.indexOf("="));
            let depth = 0;
            let inString = false;
            let endIdx = startIdx;
            for (let i = startIdx; i < content.length; i++) {
              const ch = content[i];
              if (inString) {
                if (ch === "\\") { i++; continue; }
                if (ch === '"') inString = false;
                continue;
              }
              if (ch === '"') { inString = true; continue; }
              if (ch === "{") depth++;
              else if (ch === "}") {
                depth--;
                if (depth === 0) { endIdx = i + 1; break; }
              }
            }
            const json = JSON.parse(content.slice(startIdx, endIdx));
            json.name = name;
            const ts = `import type { ResumeData } from "@open-resume/core";\n\nexport const defaultData: ResumeData = ${JSON.stringify(json, null, 2)};\n`;
            fs.writeFileSync(dataPath, ts, "utf-8");
          }

          res.end(JSON.stringify({ ok: true, id: newId }));
        } catch (e) {
          res.statusCode = 500;
          res.end(JSON.stringify({ error: String(e) }));
        }
      });

      server.middlewares.use("/__load-styles", async (req, res) => {
        try {
          const url = new URL(req.url ?? "", `http://${req.headers.host}`);
          const resumeId = url.searchParams.get("resumeId");
          if (!resumeId) {
            res.statusCode = 400;
            res.end(JSON.stringify({ error: "Missing resumeId" }));
            return;
          }

          const resumeDir = path.resolve(server.config.root, "resumes", resumeId);
          const filePath = path.join(resumeDir, "style-overrides.json");

          if (!fs.existsSync(filePath)) {
            res.end(JSON.stringify({}));
            return;
          }

          const content = fs.readFileSync(filePath, "utf-8");
          res.end(content);
        } catch (e) {
          res.statusCode = 500;
          res.end(JSON.stringify({ error: String(e) }));
        }
      });
    },
  } satisfies import("vite").Plugin;
}

export default defineConfig({
  plugins: [react(), tailwindcss(), persistPlugin()],
  server: { host: "0.0.0.0", port: 6010 },
});
