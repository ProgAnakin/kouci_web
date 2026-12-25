/**
 * Which site this build ships. Off by default, so production keeps showing the
 * wishlist. Set VITE_FULL_SITE=true (local .env, or Vercel's Preview
 * environment only) to build the full site: landing, checkout and blog.
 */
export const FULL_SITE = import.meta.env.VITE_FULL_SITE === 'true'
