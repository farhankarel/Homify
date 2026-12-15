/** A same-site path to return to after sign-in (open-redirect safe): "/x?y" only, never "//host", "\\", or the auth screens themselves. */
export function safeNext(value: string | null | undefined): string | null {
  if (!value || value.length > 300 || !value.startsWith("/") || value.startsWith("//") || value.includes("\\")) return null;
  if (/^\/(login|welcome|auth)(\/|\?|$)/.test(value)) return null;
  return value;
}
