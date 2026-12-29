export function safeReturnPath(value: unknown, fallback: string, locale?: string) {
  if (typeof value !== "string" || !value.startsWith("/") || value.length > 1024) {
    return fallback;
  }
  if (value.startsWith("//") || /[\\\u0000-\u001f\u007f]/.test(value)) return fallback;
  const url = new URL(value, "https://local.invalid");
  if (url.origin !== "https://local.invalid") return fallback;
  if (locale && !url.pathname.startsWith(`/${locale}/`)) return fallback;
  return `${url.pathname}${url.search}${url.hash}`;
}
