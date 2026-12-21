export const normalClose = 1000;

export const notAllowedClose = 1008;

export const finalCloseCodes: ReadonlySet<number> = new Set([
  normalClose,
  1003,
  notAllowedClose,
  1009,
]);

export const firstRetryMs = 500;

export const maxRetryMs = 15_000;

export const silenceMs = 25_000;
