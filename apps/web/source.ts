import { resolveFiles } from "fumadocs-mdx";
import { loader } from "fumadocs-core/source";
import { docs as rawDocs, meta as rawMeta } from "./.source";

const files = resolveFiles({ docs: rawDocs, meta: rawMeta });

export const { getPage, getPages, pageTree } = loader({
  baseUrl: "/docs",
  source: { files },
});
