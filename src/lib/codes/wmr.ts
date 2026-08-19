export const WMR_PATTERN = /^W-\d{4}-\d{3}$/;

export function isValidWmr(value: string): boolean {
  return WMR_PATTERN.test(value.trim().toUpperCase());
}

export function normalizeWmr(value: string): string {
  return value.trim().toUpperCase();
}
