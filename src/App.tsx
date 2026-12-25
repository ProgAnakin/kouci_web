import type { RouteRecord } from 'vite-react-ssg'
import { RootLayout } from './RootLayout'
import { Wishlist } from './pages/Wishlist'
import { FULL_SITE } from './lib/siteMode'

const legalRoutes: RouteRecord[] = [
  { path: 'privacy', lazy: () => import('./pages/Privacy') },
  { path: 'terms', lazy: () => import('./pages/Terms') },
]

// Private preview (default): product routes are intentionally unavailable.
// Legal pages stay public; every other path resolves to the wishlist.
const wishlistRoutes: RouteRecord[] = [
  { index: true, element: <Wishlist />, entry: 'src/pages/Wishlist.tsx' },
  ...legalRoutes,
  { path: '*', element: <Wishlist /> },
]

// Full site (VITE_FULL_SITE=true): landing, checkout and blog. Every page is
// lazy so that a wishlist build drops them entirely — unreleased copy and prices
// must not ship in the public bundle. getStaticPaths enumerates every post to pre-render.
const fullSiteRoutes: RouteRecord[] = [
  { index: true, lazy: () => import('./pages/LandingPage') },
  { path: 'checkout', lazy: () => import('./pages/Checkout') },
  { path: 'checkout/success', lazy: () => import('./pages/CheckoutSuccess') },
  ...legalRoutes,
  { path: 'blog', lazy: () => import('./pages/BlogIndex') },
  {
    path: 'blog/:slug',
    lazy: () => import('./pages/BlogPost'),
    getStaticPaths: async () => {
      const { getAllPosts } = await import('./lib/blog')
      return getAllPosts().map((post) => `blog/${post.slug}`)
    },
  },
  { path: '*', lazy: () => import('./pages/NotFound') },
]

export const routes: RouteRecord[] = [
  {
    path: '/',
    element: <RootLayout />,
    entry: 'src/RootLayout.tsx',
    children: FULL_SITE ? fullSiteRoutes : wishlistRoutes,
  },
]
