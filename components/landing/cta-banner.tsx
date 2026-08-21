"use client"

import Link from "next/link"
import { useRef } from "react"
import { motion, useInView } from "framer-motion"
import { ArrowRightIcon } from "lucide-react"
import { scaleIn, staggerContainer, fadeUp } from "@/lib/motion"

export function CtaBanner() {
  const ref = useRef(null)
  const inView = useInView(ref, { once: true, margin: "-80px" })

  return (
    <section className="relative overflow-hidden bg-[oklch(0.985_0.001_106.423)] py-[clamp(80px,10vw,120px)] px-6">
      {/* Background orb */}
      <div className="pointer-events-none absolute inset-0 flex items-center justify-center">
        <div className="h-[500px] w-[500px] rounded-full bg-[radial-gradient(circle,oklch(0.518_0.253_323.949/0.09)_0%,transparent_70%)] blur-3xl" />
      </div>

      <motion.div
        ref={ref}
        variants={staggerContainer}
        initial="hidden"
        animate={inView ? "visible" : "hidden"}
        className="relative z-10 mx-auto flex max-w-2xl flex-col items-center gap-8 text-center"
      >
        <motion.div variants={scaleIn} className="flex flex-col gap-4">
          <h2 className="text-[clamp(28px,4.5vw,48px)] font-light leading-tight tracking-[-0.02em] text-[oklch(0.147_0.004_49.25)]">
            Ready to take control
            <br />
            of your live sales?
          </h2>
          <p className="text-sm font-light text-[oklch(0.553_0.013_58.071)]">
            Sign in and get your team running.
          </p>
        </motion.div>

        <motion.div variants={fadeUp}>
          <Link href="/login">
            <motion.button
              whileHover={{ scale: 1.02, opacity: 0.92 }}
              whileTap={{ scale: 0.98 }}
              className="flex items-center gap-2 bg-gradient-to-r from-[oklch(0.518_0.253_323.949)] to-[oklch(0.592_0.249_0.584)] px-8 py-4 text-xs font-semibold tracking-widest uppercase text-white"
            >
              Sign in to LiveAdmin
              <ArrowRightIcon size={13} />
            </motion.button>
          </Link>
        </motion.div>
      </motion.div>
    </section>
  )
}
