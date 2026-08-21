"use client"

import { useState, useEffect } from "react"
import Link from "next/link"
import { motion, AnimatePresence } from "framer-motion"
import { ListIcon, XIcon } from "lucide-react"
import { Button } from "@/components/ui/button"

const links = [
  { label: "Features", href: "#features" },
  { label: "How it works", href: "#how-it-works" },
  { label: "Roles", href: "#roles" },
]

export function Nav() {
  const [scrolled, setScrolled] = useState(false)
  const [open, setOpen] = useState(false)

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 12)
    window.addEventListener("scroll", onScroll, { passive: true })
    return () => window.removeEventListener("scroll", onScroll)
  }, [])

  // lock body scroll when drawer is open
  useEffect(() => {
    document.body.style.overflow = open ? "hidden" : ""
    return () => { document.body.style.overflow = "" }
  }, [open])

  return (
    <>
      <motion.header
        initial={{ y: -20, opacity: 0 }}
        animate={{ y: 0, opacity: 1 }}
        transition={{ duration: 0.5, ease: [0.25, 0.1, 0.25, 1] }}
        className={[
          "fixed top-0 inset-x-0 z-50 transition-all duration-300",
          scrolled
            ? "bg-white/80 backdrop-blur-xl border-b border-[oklch(0.923_0.003_48.717)]"
            : "bg-transparent",
        ].join(" ")}
      >
        <div className="mx-auto flex h-16 max-w-[1100px] items-center justify-between px-6">
          {/* Logo */}
          <Link href="/" className="flex items-center gap-1.5 group">
            <span className="text-sm font-semibold tracking-widest uppercase text-[oklch(0.147_0.004_49.25)]">
              Live
            </span>
            <span
              className="size-1.5 rounded-full bg-[oklch(0.518_0.253_323.949)] transition-transform duration-300 group-hover:scale-125"
            />
            <span className="text-sm font-semibold tracking-widest uppercase text-[oklch(0.147_0.004_49.25)]">
              Admin
            </span>
          </Link>

          {/* Desktop links */}
          <nav className="hidden md:flex items-center gap-8">
            {links.map((l) => (
              <a
                key={l.href}
                href={l.href}
                className="text-xs font-medium tracking-widest uppercase text-[oklch(0.553_0.013_58.071)] hover:text-[oklch(0.147_0.004_49.25)] transition-colors duration-200"
              >
                {l.label}
              </a>
            ))}
          </nav>

          {/* Desktop CTA */}
          <div className="hidden md:flex items-center gap-3">
            <Link href="/login">
              <Button variant="outline" size="sm">
                Sign in
              </Button>
            </Link>
          </div>

          {/* Mobile hamburger */}
          <button
            onClick={() => setOpen(true)}
            className="md:hidden flex items-center justify-center w-9 h-9 text-[oklch(0.553_0.013_58.071)] hover:text-[oklch(0.147_0.004_49.25)] transition-colors"
            aria-label="Open menu"
          >
            <ListIcon size={20} />
          </button>
        </div>
      </motion.header>

      {/* Mobile drawer */}
      <AnimatePresence>
        {open && (
          <>
            {/* Backdrop */}
            <motion.div
              key="backdrop"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              transition={{ duration: 0.2 }}
              onClick={() => setOpen(false)}
              className="fixed inset-0 z-50 bg-black/20 backdrop-blur-sm"
            />

            {/* Drawer */}
            <motion.div
              key="drawer"
              initial={{ x: "100%" }}
              animate={{ x: 0 }}
              exit={{ x: "100%" }}
              transition={{ duration: 0.3, ease: [0.25, 0.1, 0.25, 1] }}
              className="fixed top-0 right-0 bottom-0 z-50 w-72 bg-white border-l border-[oklch(0.923_0.003_48.717)] flex flex-col"
            >
              <div className="flex items-center justify-between px-6 h-16 border-b border-[oklch(0.923_0.003_48.717)]">
                <span className="text-xs font-semibold tracking-widest uppercase text-[oklch(0.553_0.013_58.071)]">
                  Menu
                </span>
                <button
                  onClick={() => setOpen(false)}
                  className="flex items-center justify-center w-9 h-9 text-[oklch(0.553_0.013_58.071)] hover:text-[oklch(0.147_0.004_49.25)] transition-colors"
                  aria-label="Close menu"
                >
                  <XIcon size={18} />
                </button>
              </div>

              <nav className="flex flex-col px-6 py-8 gap-1">
                {links.map((l, i) => (
                  <motion.a
                    key={l.href}
                    href={l.href}
                    initial={{ opacity: 0, x: 16 }}
                    animate={{ opacity: 1, x: 0 }}
                    transition={{ delay: i * 0.06 + 0.1 }}
                    onClick={() => setOpen(false)}
                    className="py-3 text-sm font-medium tracking-wider uppercase text-[oklch(0.553_0.013_58.071)] hover:text-[oklch(0.518_0.253_323.949)] transition-colors border-b border-[oklch(0.923_0.003_48.717)] last:border-0"
                  >
                    {l.label}
                  </motion.a>
                ))}
              </nav>

              <div className="mt-auto px-6 pb-10">
                <Link href="/login" onClick={() => setOpen(false)}>
                  <Button className="w-full bg-gradient-to-r from-[oklch(0.518_0.253_323.949)] to-[oklch(0.592_0.249_0.584)] text-white border-0 hover:opacity-90">
                    Sign in
                  </Button>
                </Link>
              </div>
            </motion.div>
          </>
        )}
      </AnimatePresence>
    </>
  )
}
