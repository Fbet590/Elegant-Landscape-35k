"use client"

import { useEffect, useState } from "react"
import Link from "next/link"
import { Menu, X, Phone } from "lucide-react"

const navLinks = [
  { label: "About", href: "#about" },
  { label: "Testimonials", href: "#testimonials" },
  { label: "Services", href: "#services" },
  { label: "Our Work", href: "#gallery" },
  { label: "FAQs", href: "#faqs" },
]

const EDITORIAL_NAV_HEIGHT = 68

export function Navbar({ light = false, editorial = false }: { light?: boolean; editorial?: boolean }) {
  const [mobileOpen, setMobileOpen] = useState(false)
  const [pastHero, setPastHero] = useState(false)

  useEffect(() => {
    if (!editorial) return
    const update = () => {
      const hero = document.getElementById("quote")
      setPastHero(hero ? hero.getBoundingClientRect().bottom <= EDITORIAL_NAV_HEIGHT : window.scrollY > 0)
    }
    update()
    window.addEventListener("scroll", update, { passive: true })
    window.addEventListener("resize", update)
    return () => {
      window.removeEventListener("scroll", update)
      window.removeEventListener("resize", update)
    }
  }, [editorial])

  if (editorial) {
    const solid = pastHero || mobileOpen
    return (
      <header
        className="editorial fixed inset-x-0 top-0 z-50 border-b border-transparent transition-colors duration-300"
        style={{
          backgroundColor: solid ? "var(--background)" : "transparent",
          borderBottomColor: solid ? "var(--border)" : "transparent",
        }}
      >
        <nav className="mx-auto flex max-w-7xl items-center justify-between px-5" style={{ height: EDITORIAL_NAV_HEIGHT }}>
          <Link href="/" className="flex items-center" aria-label="Elegant Landscape Inc. home">
            <img src="/images/elegant-landscape-logo-cream.png" alt="Elegant Landscape Inc." className="h-10 w-auto object-contain" />
          </Link>

          <div className="hidden items-center gap-8 lg:flex">
            {navLinks.map((link) => (
              <Link
                key={link.label}
                href={link.href}
                className="text-[12px] uppercase tracking-[0.15em] text-foreground/70 transition-colors hover:text-highlight"
              >
                {link.label}
              </Link>
            ))}
            <Link
              href="#quote"
              className="text-[12px] uppercase tracking-[0.15em] text-highlight transition-opacity hover:opacity-80"
            >
              Book Your Free Quote
            </Link>
          </div>

          <button
            className="flex h-9 w-9 items-center justify-center text-foreground lg:hidden"
            onClick={() => setMobileOpen(!mobileOpen)}
            aria-label="Toggle menu"
            aria-expanded={mobileOpen}
          >
            {mobileOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
          </button>
        </nav>

        {mobileOpen && (
          <div className="border-t border-border px-6 py-5 lg:hidden">
            <div className="flex flex-col gap-1">
              {navLinks.map((link) => (
                <Link
                  key={link.label}
                  href={link.href}
                  className="py-3 text-[12px] uppercase tracking-[0.15em] text-foreground/70 transition-colors hover:text-highlight"
                  onClick={() => setMobileOpen(false)}
                >
                  {link.label}
                </Link>
              ))}
              <Link
                href="#quote"
                className="mt-2 py-3 text-[12px] uppercase tracking-[0.15em] text-highlight"
                onClick={() => setMobileOpen(false)}
              >
                Book Your Free Quote
              </Link>
            </div>
          </div>
        )}
      </header>
    )
  }

  return (
    <header className={light ? "nav-light sticky top-0 z-50" : "sticky top-0 z-50"}>
      <nav className="bg-background/95 backdrop-blur-sm border-b border-border/50 mx-auto flex max-w-7xl items-center justify-between px-5 py-2.5">
        <Link href="/" className="flex items-center">
          <img
            src="/images/elegant-landscape-logo.jpg"
            alt="Elegant Landscape Inc."
            className="h-12 w-auto object-contain"
            style={{ mixBlendMode: "var(--v-logo-blend)" as React.CSSProperties["mixBlendMode"] }}
          />
        </Link>

        <div className="hidden items-center gap-6 lg:flex">
          {navLinks.map((link) => (
            <Link
              key={link.label}
              href={link.href}
              className="text-[13px] font-medium tracking-wide text-foreground/70 transition-colors hover:text-brand-dark"
            >
              {link.label}
            </Link>
          ))}
          <Link
            href="#quote"
            className="flex items-center gap-1.5 rounded-[var(--v-cta-radius)] bg-brand px-5 py-2 text-[13px] font-semibold text-on-brand transition-all hover:bg-brand-dark hover:shadow-md"
          >
            <Phone className="h-3.5 w-3.5" />
            Book Your Free Quote
          </Link>
        </div>

        <button
          className="lg:hidden flex h-9 w-9 items-center justify-center rounded-full bg-muted text-foreground transition-colors hover:bg-muted/80"
          onClick={() => setMobileOpen(!mobileOpen)}
          aria-label="Toggle menu"
        >
          {mobileOpen ? <X className="h-4 w-4" /> : <Menu className="h-4 w-4" />}
        </button>
      </nav>

      {mobileOpen && (
        <div className="border-t border-border/50 bg-background/98 backdrop-blur-sm px-6 py-5 lg:hidden">
          <div className="flex flex-col gap-1">
            {navLinks.map((link) => (
              <Link
                key={link.label}
                href={link.href}
                className="rounded-lg px-3 py-2.5 text-[15px] font-medium text-foreground/80 transition-colors hover:bg-muted hover:text-brand-dark"
                onClick={() => setMobileOpen(false)}
              >
                {link.label}
              </Link>
            ))}
            <Link
              href="#quote"
              className="mt-3 flex items-center justify-center gap-2 rounded-[var(--v-cta-radius)] bg-brand px-5 py-3 text-[14px] font-semibold text-on-brand transition-colors hover:bg-brand-dark"
              onClick={() => setMobileOpen(false)}
            >
              <Phone className="h-4 w-4" />
              Book Your Free Quote
            </Link>
          </div>
        </div>
      )}
    </header>
  )
}
