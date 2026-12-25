import { LazyMotion, domAnimation } from 'motion/react'
import { Analytics } from '@vercel/analytics/react'
import { SpeedInsights } from '@vercel/speed-insights/react'
import { Footer } from './components/layout/Footer'
import { Navbar } from './components/layout/Navbar'
import { Sidebar } from './components/layout/Sidebar'
import { ScrollProgress } from './components/ui/ScrollProgress'
import { ScrollToHash } from './components/ScrollToHash'
import { PageTransition } from './components/PageTransition'
import { useSmoothScroll } from './hooks/useSmoothScroll'
import { FULL_SITE } from './lib/siteMode'

/**
 * Persistent shell shared by every route: smooth scroll, progress bar, skip
 * link and the animated page outlet — framed by the navbar and footer on the
 * full site, or by the locked sidebar during the private preview. All scroll
 * logic runs in effects, so this renders cleanly during static generation too.
 *
 * A single LazyMotion (with the lightweight `domAnimation` feature set, `strict`
 * so only the tree-shakeable `m` component is used) powers every motion element
 * on the site — page transitions, the mobile menu, the FAQ, the hero parallax —
 * without pulling the full motion bundle onto any page.
 */
export function RootLayout() {
  // Inertial smooth scroll (reduced-motion safe), site-wide.
  useSmoothScroll()

  return (
    <LazyMotion features={domAnimation} strict>
      <ScrollProgress />
      <a
        href="#main"
        className="sr-only focus:not-sr-only focus:fixed focus:left-4 focus:top-4 focus:z-[100] focus:rounded-full focus:bg-brand focus:px-5 focus:py-2 focus:text-sm focus:font-medium focus:text-bg"
      >
        Skip to content
      </a>

      <ScrollToHash />
      {FULL_SITE ? (
        <>
          <Navbar />
          <PageTransition />
          <Footer />
        </>
      ) : (
        <>
          <Sidebar />
          <div className="lg:pl-48">
            <PageTransition />
          </div>
        </>
      )}
      {/* Cookieless visit + performance telemetry (only active on Vercel). */}
      <Analytics />
      <SpeedInsights />
    </LazyMotion>
  )
}
