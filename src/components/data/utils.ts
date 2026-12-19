export function neverChanges(): () => void {
  return () => {};
}
