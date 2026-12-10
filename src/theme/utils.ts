export function rem(pixels: number): string {
  return `${pixels / 16}rem`;
}

export function text(size: number, lineHeight: number, weight = 400) {
  return { fontSize: rem(size), lineHeight: lineHeight / size, fontWeight: weight };
}
