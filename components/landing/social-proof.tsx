"use client"

import { motion } from "framer-motion"
import { useInView } from "framer-motion"
import { useRef } from "react"
import { staggerContainer, fadeUp } from "@/lib/motion"

const stats = [
  { value: "3 Roles", label: "Admin · Seller · Assistant Owner" },
  { value: "Real-time", label: "Live session tracking" },
  { value: "Zero gaps", label: "Full audit trail" },
]

export function SocialProof() {
  const ref = useRef(null)
  const inView = useInView(ref, { once: true, margin: "-60px" })

  return (
    <section
      ref={ref}
      className="border-y border-[oklch(0.923_0.003_48.717)] bg-[oklch(0.985_0.001_106.423)]"
    >
      <motion.div
        variants={staggerContainer}
        initial="hidden"
        animate={inView ? "visible" : "hidden"}
        className="mx-auto flex max-w-[1100px] flex-col items-center divide-y divide-[oklch(0.923_0.003_48.717)] sm:flex-row sm:divide-x sm:divide-y-0"
      >
        {stats.map((s) => (
          <motion.div
            key={s.value}
            variants={fadeUp}
            className="flex flex-1 flex-col items-center gap-1 px-8 py-7 text-center"
          >
            <span className="text-sm font-semibold tracking-widest uppercase text-[oklch(0.518_0.253_323.949)]">
              {s.value}
            </span>
            <span className="text-xs tracking-wide text-[oklch(0.553_0.013_58.071)]">
              {s.label}
            </span>
          </motion.div>
        ))}
      </motion.div>
    </section>
  )
}
