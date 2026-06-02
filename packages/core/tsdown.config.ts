import { defineConfig } from "tsdown";

export default defineConfig({
  entry: {
    index: "src/index.ts",
    vite: "src/vite/index.ts",
    locale: "src/locale/index.ts",
  },
  format: "esm",
  clean: true,
  dts: true,
  external: ["react", "react-dom", "vite"],
});
