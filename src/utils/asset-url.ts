// Resolves a file from /public to a URL that works both at the domain root and
// under a sub-path (VITE_BASE_PATH). Plain "/assets/..." strings break whenever
// the game is hosted below the root, because they ignore the configured base.
export function assetUrl(path: string): string {
  const base = import.meta.env.BASE_URL
  return `${base}${path.replace(/^\/+/, '')}`
}
