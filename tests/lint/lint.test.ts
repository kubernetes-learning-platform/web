import { readFile } from "node:fs/promises";
import { beforeAll, describe, expect, it } from "vitest";
import { cases } from "./cases";
import { lintFiles } from "./lint";
import type { LintCase } from "./types";

const numbered = cases.map((item, index) => ({
  ...item,
  file: item.file.replace("/sample/", `/sample${index}/`),
}));

describe("lint rules", () => {
  const found: Record<"bad" | "good", (file: string) => string> = {
    bad: () => "",
    good: () => "",
  };

  beforeAll(async () => {
    const lint = (kind: "bad" | "good") =>
      lintFiles(Object.fromEntries(numbered.map((item: LintCase) => [item.file, item[kind]])));
    [found.bad, found.good] = await Promise.all([lint("bad"), lint("good")]);
  });

  it.for(numbered)("$rule", ({ file, message }) => {
    expect(found.bad(file)).toContain(message);
    expect(found.good(file)).not.toContain(message);
  });
});

describe("tsconfig.json", () => {
  const args = ["--config-path=lint/tsconfig.biome.json", "tsconfig.json"];

  it("passes as it is", async () => {
    expect((await lintFiles({}, args))("tsconfig.json")).toBe("");
  });

  it.for([
    ['"target": "ES2022"', '"target": "ES2017"', "Target ES2022"],
    ['"noUncheckedIndexedAccess": true,', "", "Turn on noUncheckedIndexedAccess"],
    ['"noFallthroughCasesInSwitch": true', '"noFallthroughCasesInSwitch": false', "Keep this"],
    ['"allowJs": false', '"allowJs": true', "Keep allowJs off"],
  ] as const)("refuses %s changed to %s", async ([from, to, message]) => {
    const source = await readFile("tsconfig.json", "utf8");
    expect(source).toContain(from);
    const found = await lintFiles({ "tsconfig.json": source.replace(from, to) }, args);
    expect(found("tsconfig.json")).toContain(message);
  });
});
