import { signInPath } from "./constants";

export function loginPath(next: string): string {
  return next === "/" ? signInPath : `${signInPath}?next=${encodeURIComponent(next)}`;
}
