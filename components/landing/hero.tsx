"use client"

import Link from "next/link"
import { motion } from "framer-motion"
import { ArrowRightIcon, ChevronDownIcon } from "lucide-react"
import { staggerContainer, wordReveal, fadeIn, fadeUp, float, floatSlow } from "@/lib/motion"

const headline = "Run your live sells.\nWithout the chaos.".split(" ")

export function Hero() {
  return (
    <section className="relative flex min-h-[100svh] flex-col items-center justify-center overflow-hidden bg-white px-6 text-center">
      {/* Gradient orbs */}
      <motion.div
        animate={float}
        className="pointer-events-none absolute -top-32 -right-32 h-[600px] w-[600px] rounded-full bg-[radial-gradient(circle,oklch(0.518_0.253_323.949/0.13)_0%,transparent_70%)] blur-3xl md:h-[700px] md:w-[700px]"
      />
      <motion.div
        animate={floatSlow}
        className="pointer-events-none absolute -bottom-24 -left-24 h-[400px] w-[400px] rounded-full bg-[radial-gradient(circle,oklch(0.823_0.12_346.018/0.10)_0%,transparent_70%)] blur-3xl md:h-[500px] md:w-[500px]"
      />

      {/* Content */}
      <div className="relative z-10 flex flex-col items-center gap-8 max-w-4xl">
        {/* Label */}
        <motion.span
          variants={fadeIn}
          initial="hidden"
          animate="visible"
          transition={{ delay: 0.15 }}
          className="text-[10px] font-semibold tracking-[0.22em] uppercase text-[oklch(0.518_0.253_323.949)]"
        >
          Shift &amp; Sales Management
        </motion.span>

        {/* Headline — word by word */}
        <motion.h1
          variants={staggerContainer}
          initial="hidden"
          animate="visible"
          className="flex flex-wrap justify-center gap-x-[0.32em] gap-y-1 text-[clamp(38px,7vw,76px)] font-light leading-[1.08] tracking-[-0.03em] text-[oklch(0.147_0.004_49.25)]"
        >
          {headline.map((word, i) => (
            <motion.span key={i} variants={wordReveal} className={word === "chaos." ? "block w-full" : ""}>
              {word === "chaos." ? (
                <>
                  <span className="bg-gradient-to-r from-[oklch(0.518_0.253_323.949)] to-[oklch(0.592_0.249_0.584)] bg-clip-text text-transparent">
                    Without
                  </span>{" "}
                  <span className="bg-gradient-to-r from-[oklch(0.518_0.253_323.949)] to-[oklch(0.592_0.249_0.584)] bg-clip-text text-transparent">
                    the chaos.
                  </span>
                </>
              ) : (
                word
              )}
            </motion.span>
          ))}
        </motion.h1>

        {/* Subheadline */}
        <motion.p
          variants={fadeUp}
          initial="hidden"
          animate="visible"
          transition={{ delay: 0.75 }}
          className="max-w-xl text-[clamp(16px,2.2vw,19px)] font-light leading-relaxed text-[oklch(0.553_0.013_58.071)]"
        >
          Track shifts, manage live sessions, and reconcile platform sales —
          all in one place built for live-selling teams.
        </motion.p>

        {/* CTA row */}
        <motion.div
          variants={fadeUp}
          initial="hidden"
          animate="visible"
          transition={{ delay: 0.95 }}
          className="flex flex-col items-center gap-3 sm:flex-row"
        >
          <Link href="/login">
            <motion.button
              whileHover={{ scale: 1.02, opacity: 0.92 }}
              whileTap={{ scale: 0.98 }}
              className="flex items-center gap-2 bg-gradient-to-r from-[oklch(0.518_0.253_323.949)] to-[oklch(0.592_0.249_0.584)] px-7 py-3.5 text-xs font-semibold tracking-widest uppercase text-white transition-opacity"
            >
              Get Started
              <ArrowRightIcon size={13} />
            </motion.button>
          </Link>

          <a
            href="#how-it-works"
            className="text-xs font-medium tracking-widest uppercase text-[oklch(0.553_0.013_58.071)] hover:text-[oklch(0.518_0.253_323.949)] transition-colors px-2 py-3.5"
          >
            See how it works
          </a>
        </motion.div>
      </div>

      {/* Scroll chevron */}
      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ delay: 1.4 }}
        className="absolute bottom-8 left-1/2 -translate-x-1/2"
      >
        <motion.div
          animate={{ y: [0, 6, 0] }}
          transition={{ duration: 1.8, repeat: Infinity, ease: "easeInOut" }}
        >
          <ChevronDownIcon size={18} className="text-[oklch(0.923_0.003_48.717)]" />
        </motion.div>
      </motion.div>
    </section>
  )
}
