/** Tujuan setelah masuk hanya path internal, supaya ?lanjut= tidak melempar ke situs lain. */
export function safeNextPath(value: string | null, fallback: string) {
  if (!value || !value.startsWith('/') || value.startsWith('//')) return fallback;
  return value;
}
