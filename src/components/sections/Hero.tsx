import { Suspense, lazy, useEffect, useLayoutEffect, useRef, useState } from 'react'
import gsap from 'gsap'
import { ScrollTrigger } from 'gsap/ScrollTrigger'
import { track } from '@vercel/analytics'
import { ButtonLink, ButtonTo } from '../ui/Button'
import { usePrefersReducedMotion } from '../../hooks/usePrefersReducedMotion'
import { useCanvasActivation } from '../../hooks/useCanvasActivation'

if (typeof window !== 'undefined') gsap.registerPlugin(ScrollTrigger)

// The 3D water bundle is code-split so the headline paints immediately.
const HeroCanvas = lazy(() => import('../../three/HeroCanvas'))

export function Hero() {
  const sectionRef = useRef<HTMLElement>(null)
  const contentRef = useRef<HTMLDivElement>(null)
  const reduced = usePrefersReducedMotion()

  // Defer the heavy 3D to browser-idle, and pause it when scrolled off-screen.
  const [backdropRef, mount, active] = useCanvasActivation<HTMLDivElement>({ rootMargin: '300px' })
  const [loaded, setLoaded] = useState(false)

  // Orchestrated entrance + a scroll parallax that drifts the content up and
  // fades it as the hero scrolls away. Both skipped under reduced motion.
  useLayoutEffect(() => {
    if (reduced || !sectionRef.current || !contentRef.current) return
    const ctx = gsap.context(() => {
      gsap.from(contentRef.current!.children, {
        y: 30,
        autoAlpha: 0,
        duration: 1.1,
        ease: 'expo.out',
        stagger: 0.12,
        delay: 0.15,
      })

      gsap.to(contentRef.current, {
        yPercent: -16,
        opacity: 0.3,
        ease: 'none',
        scrollTrigger: {
          trigger: sectionRef.current,
          start: 'top top',
          end: 'bottom top',
          scrub: true,
        },
      })
    }, sectionRef)
    return () => ctx.revert()
  }, [reduced])

  // Pointer micro-parallax: each text element drifts a few px toward the cursor
  // at a different depth, giving the headline a sense of layers. Driven through
  // the CSS `translate` property (independent of the `transform` GSAP animates,
  // so the two never fight), rAF-smoothed, fine-pointer only, reduced-motion off.
  useEffect(() => {
    if (reduced) return
    if (typeof window === 'undefined' || !window.matchMedia('(pointer: fine)').matches) return
    const section = sectionRef.current
    const content = contentRef.current
    if (!section || !content) return

    const items = Array.from(content.children) as HTMLElement[]
    // Per-element depth (px at full deflection): headline moves most.
    const depth = [7, 15, 10, 5, 6]
    let tx = 0
    let ty = 0
    let cx = 0
    let cy = 0
    let raf = 0
    let running = false

    const frame = () => {
      cx += (tx - cx) * 0.09
      cy += (ty - cy) * 0.09
      items.forEach((el, i) => {
        const d = depth[i] ?? 5
        el.style.translate = `${(cx * d).toFixed(2)}px ${(cy * d * 0.55).toFixed(2)}px`
      })
      const settled = Math.abs(tx - cx) < 0.002 && Math.abs(ty - cy) < 0.002 && tx === 0 && ty === 0
      if (settled) {
        running = false
      } else {
        raf = requestAnimationFrame(frame)
      }
    }
    const kick = () => {
      if (!running) {
        running = true
        raf = requestAnimationFrame(frame)
      }
    }
    const onMove = (e: PointerEvent) => {
      const r = section.getBoundingClientRect()
      tx = ((e.clientX - r.left) / r.width - 0.5) * 2
      ty = ((e.clientY - r.top) / r.height - 0.5) * 2
      kick()
    }
    const onLeave = () => {
      tx = 0
      ty = 0
      kick()
    }

    window.addEventListener('pointermove', onMove, { passive: true })
    section.addEventListener('pointerleave', onLeave)
    return () => {
      window.removeEventListener('pointermove', onMove)
      section.removeEventListener('pointerleave', onLeave)
      cancelAnimationFrame(raf)
      items.forEach((el) => {
        el.style.translate = ''
      })
    }
  }, [reduced])

  return (
    <section
      id="hero"
      ref={sectionRef}
      className="relative flex h-[100svh] min-h-[640px] w-full overflow-hidden pt-[64px] sm:items-center sm:pt-0"
    >
      {/* Decorative 3D water backdrop. The accessible content is the headline
          and copy below — so the canvas itself is hidden from assistive tech. */}
      <div ref={backdropRef} className="absolute inset-0" aria-hidden="true">
        {/* Lightweight poster: shows instantly, the canvas fades in over it. */}
        <div className="absolute inset-0 bg-[radial-gradient(120%_80%_at_70%_32%,rgba(126,139,99,0.16),transparent_55%),linear-gradient(to_bottom,#0c0d0a_0%,#131512_72%)]" />

        {/* On phones the whole scene shifts down so the goal clears the copy and
            the ball settles below the CTAs instead of behind them. */}
        {mount && (
          <div
            className={`absolute inset-0 transition-opacity duration-700 ease-out max-md:translate-y-[9%] ${
              loaded ? 'opacity-100' : 'opacity-0'
            }`}
          >
            <Suspense fallback={null}>
              <HeroCanvas active={active} onReady={() => setLoaded(true)} />
            </Suspense>
          </div>
        )}

        {/* Left scrim — keeps the headline fully legible over open water while
            the ball and goal sit clear, on the right. */}
        <div className="pointer-events-none absolute inset-0 bg-[linear-gradient(to_right,#131512_0%,rgba(19,21,18,0.7)_40%,transparent_70%)]" />
        {/* On phones the text sits over the scene, so add a soft global dim. */}
        <div className="pointer-events-none absolute inset-0 bg-bg/55 md:hidden" />
        {/* Top + bottom fades for grounding. */}
        <div className="pointer-events-none absolute inset-0 bg-gradient-to-b from-bg/45 via-transparent to-bg" />
        {/* Cinematic vignette (replaces the post-processing one — free). */}
        <div className="pointer-events-none absolute inset-0 bg-[radial-gradient(130%_130%_at_55%_45%,transparent_55%,rgba(8,9,7,0.7))]" />
      </div>

      <div ref={contentRef} className="container-content relative">
        <p className="eyebrow">Water polo intelligence</p>
        <h1 className="mt-5 max-w-4xl text-5xl font-bold leading-[0.95] text-ink sm:text-6xl md:text-7xl">
          Master <span className="text-brand-light">Every Play</span>
        </h1>
        <p className="mt-6 max-w-xl text-lg leading-relaxed text-silver">
          The water polo app your club buys once and owns — player stats, penalty maps, animated
          tactics and live match tracking. Stop coaching from memory; start coaching from data.
        </p>
        <p className="mt-4 flex max-w-xl items-start gap-2 text-sm text-silver/70">
          <span
            className="mt-[7px] h-1.5 w-1.5 shrink-0 rounded-full bg-brand-light"
            aria-hidden="true"
          />
          v1 founding-club licenses open · the price only goes up
        </p>
        <div className="mt-9 flex max-w-md flex-col items-stretch gap-3 sm:max-w-none sm:flex-row sm:items-center sm:gap-4">
          <ButtonTo
            to="/checkout"
            withArrow
            className="w-full justify-center sm:w-auto"
            onClick={() => track('cta_click', { placement: 'hero', label: 'checkout' })}
          >
            Get Kouci for your club
          </ButtonTo>
          <ButtonLink
            href="#pricing"
            variant="ghost"
            className="w-full justify-center sm:w-auto"
            onClick={() => track('cta_click', { placement: 'hero', label: 'pricing' })}
          >
            See what it costs
          </ButtonLink>
        </div>
      </div>

      {/* Scroll cue — a real link, so the hint is also the shortcut. */}
      <a
        href="#pain"
        aria-label="Scroll to why Kouci exists"
        className="absolute bottom-[100px] left-1/2 flex -translate-x-1/2 flex-col items-center gap-2 rounded-full px-3 py-1 text-silver/70 transition-colors hover:text-brand-light md:bottom-7"
      >
        <span className="text-[10px] uppercase tracking-[0.3em]">Scroll</span>
        <span
          aria-hidden="true"
          className="h-9 w-px animate-pulse bg-gradient-to-b from-silver/60 to-transparent"
        />
      </a>
    </section>
  )
}
