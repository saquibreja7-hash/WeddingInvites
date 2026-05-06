const blockedSlugWords = new Set([
  "admin",
  "api",
  "auth",
  "login",
  "signup",
  "support",
  "www",
  "sex",
  "porn",
  "fuck",
  "shit",
]);

export function slugify(value: string) {
  return value
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "")
    .replace(/-{2,}/g, "-");
}

export function generateWeddingSlug(brideName: string, groomName: string, weddingDate: string) {
  const year = weddingDate ? new Date(`${weddingDate}T00:00:00`).getFullYear() : new Date().getFullYear();
  return slugify(`${brideName}-${groomName}-${year}`);
}

export function isSlugAllowed(slug: string) {
  return slug.split("-").every((part) => !blockedSlugWords.has(part));
}
