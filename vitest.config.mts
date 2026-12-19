import { defineConfig } from "vitest/config";

export default defineConfig({
  resolve: { alias: { "@": new URL("./src", import.meta.url).pathname } },
  test: {
    restoreMocks: true,
    projects: [
      { extends: true, test: { name: "node", include: ["tests/{lint,unit}/**/*.test.ts"] } },
      {
        extends: true,
        test: {
          name: "browser",
          environment: "jsdom",
          include: ["tests/browser/**/*.test.tsx"],
          setupFiles: ["tests/browser/setup.ts"],
        },
      },
    ],
  },
});
