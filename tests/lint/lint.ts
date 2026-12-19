import { execFile } from "node:child_process";
import { cp, mkdir, mkdtemp, rm, writeFile } from "node:fs/promises";
import { tmpdir } from "node:os";
import path from "node:path";
import type { LintReport } from "./types";

const biome = path.resolve("node_modules/.bin/biome");
const configFiles = ["biome.json", ".gitignore", "src/biome.json", "lint", "tsconfig.json"];

export async function lintFiles(
  files: Record<string, string>,
  args: string[] = ["."],
): Promise<(file: string) => string> {
  const folder = await mkdtemp(path.join(tmpdir(), "web-lint-"));
  try {
    for (const file of configFiles) {
      await cp(file, path.join(folder, file), { recursive: true });
    }
    for (const [file, code] of Object.entries(files)) {
      const target = path.join(folder, file);
      await mkdir(path.dirname(target), { recursive: true });
      await writeFile(target, `${code}\n`);
    }
    const { diagnostics } = await run(folder, args);
    return (file) =>
      diagnostics
        .filter(({ location }) => location?.path === file)
        .map(({ category, message }) => `${category}: ${message}`)
        .join("\n");
  } finally {
    await rm(folder, { recursive: true });
  }
}

function run(folder: string, args: string[]): Promise<LintReport> {
  const options = ["lint", "--reporter=json", "--max-diagnostics=none", ...args];
  return new Promise((resolve, reject) => {
    execFile(biome, options, { cwd: folder, maxBuffer: 2 ** 26 }, (_failed, stdout, stderr) => {
      try {
        resolve(JSON.parse(stdout));
      } catch {
        reject(new Error(stderr || stdout));
      }
    });
  });
}
