"use client"

import { Children, useCallback, useEffect, useRef, useState, type ReactNode } from "react"
import { ChevronLeft, ChevronRight } from "lucide-react"
import { cn } from "@/lib/utils"

type EditorialCarouselProps = {
  label: string
  children: ReactNode
  className?: string
}

export function EditorialCarousel({ label, children, className }: EditorialCarouselProps) {
  const scroller = useRef<HTMLDivElement>(null)
  const pendingIndex = useRef<number | null>(null)
  const [index, setIndex] = useState(0)
  const [height, setHeight] = useState<number | undefined>(undefined)
  const slides = Children.toArray(children)
  const atStart = index <= 0
  const atEnd = index >= slides.length - 1

  const update = useCallback(() => {
    const el = scroller.current
    if (!el || el.clientWidth === 0) return
    const current = Math.min(slides.length - 1, Math.max(0, Math.round(el.scrollLeft / el.clientWidth)))
    setIndex(current)
    const slide = el.children[current] as HTMLElement | undefined
    if (slide) setHeight(slide.offsetHeight)
    if (pendingIndex.current !== null && Math.abs(el.scrollLeft - pendingIndex.current * el.clientWidth) < 2) {
      pendingIndex.current = null
    }
  }, [slides.length])

  useEffect(() => {
    update()
    window.addEventListener("resize", update)
    return () => window.removeEventListener("resize", update)
  }, [update])

  function goTo(direction: 1 | -1) {
    const el = scroller.current
    if (!el) return
    const base = pendingIndex.current ?? index
    const next = Math.min(slides.length - 1, Math.max(0, base + direction))
    pendingIndex.current = next
    el.scrollTo({ left: next * el.clientWidth, behavior: "smooth" })
  }

  const buttonClass = cn(
    "flex size-11 items-center justify-center rounded-[2px] border border-border text-foreground transition-colors",
    "hover:border-highlight hover:text-highlight disabled:cursor-not-allowed disabled:opacity-30 disabled:hover:border-border disabled:hover:text-foreground"
  )

  return (
    <div className={className} role="region" aria-roledescription="carousel" aria-label={label}>
      <div
        ref={scroller}
        onScroll={update}
        onTouchStart={() => (pendingIndex.current = null)}
        onWheel={() => (pendingIndex.current = null)}
        tabIndex={0}
        style={{ height }}
        className="flex snap-x snap-mandatory items-start overflow-x-auto overscroll-x-contain scroll-smooth transition-[height] duration-300 [-ms-overflow-style:none] [scrollbar-width:none] focus-visible:outline focus-visible:outline-1 focus-visible:outline-highlight [&::-webkit-scrollbar]:hidden"
      >
        {slides.map((slide, i) => (
          <div
            key={i}
            role="group"
            aria-roledescription="slide"
            aria-label={`${i + 1} of ${slides.length}`}
            className="w-full shrink-0 snap-center"
          >
            {slide}
          </div>
        ))}
      </div>

      <div className="mt-10 flex items-center justify-center gap-6">
        <button
          type="button"
          onClick={() => goTo(-1)}
          disabled={atStart}
          aria-label={`Previous ${label.toLowerCase()}`}
          className={buttonClass}
        >
          <ChevronLeft className="size-4" aria-hidden="true" />
        </button>

        <p className="min-w-16 text-center text-[11px] uppercase tracking-[0.2em] text-foreground/60" aria-live="polite">
          {index + 1} / {slides.length}
        </p>

        <button
          type="button"
          onClick={() => goTo(1)}
          disabled={atEnd}
          aria-label={`Next ${label.toLowerCase()}`}
          className={buttonClass}
        >
          <ChevronRight className="size-4" aria-hidden="true" />
        </button>
      </div>
    </div>
  )
}
