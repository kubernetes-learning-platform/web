import { existsSync } from "node:fs";
import { glob, readFile } from "node:fs/promises";
import path from "node:path";
import { describe, expect, it } from "vitest";
import { publicPaths } from "@/lib/account/constants";

const app = "src/app";
const pages = (await Array.fromAsync(glob(`${app}/**/page.tsx`))).sort();

function foldersAbove(file: string): string[] {
  const parts = path.relative(app, path.dirname(file)).split(path.sep).filter(Boolean);
  return parts.map((_part, index) => path.join(app, ...parts.slice(0, index + 1))).toReversed();
}

function addressOf(file: string): string {
  const parts = path.relative(app, path.dirname(file)).split(path.sep);
  return `/${parts.filter((part) => part && !part.startsWith("(")).join("/")}`;
}

describe("every page", () => {
  it("is found", () => {
    expect(pages.map(addressOf).sort()).toEqual(["/", "/login", "/session/[id]"]);
  });

  it.for(pages)("%s has an error screen below the root's", (page) => {
    const screens = foldersAbove(page).filter((folder) =>
      existsSync(path.join(folder, "error.tsx")),
    );
    expect(screens).not.toEqual([]);
  });

  it.for(pages.filter((page) => !publicPaths.has(addressOf(page))))(
    "%s has a layout that checks the sign-in",
    async (page) => {
      const layouts = foldersAbove(page)
        .map((folder) => path.join(folder, "layout.tsx"))
        .filter((file) => existsSync(file));
      const sources = await Promise.all(layouts.map((file) => readFile(file, "utf8")));
      expect(sources.some((source) => source.includes("<RequireSignIn"))).toBe(true);
    },
  );

  it.for(pages.filter((page) => !publicPaths.has(addressOf(page))))(
    "%s tells Next that the server doesn't render it",
    async (page) => {
      expect(await readFile(page, "utf8")).toContain("export const instant = false;");
    },
  );
});

describe("the app", () => {
  it.for(["error.tsx", "global-error.tsx", "not-found.tsx"])("has %s", (file) => {
    expect(existsSync(path.join(app, file))).toBe(true);
  });
});
