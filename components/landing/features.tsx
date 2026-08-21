"use client"

import { useRef } from "react"
import { motion, useInView } from "framer-motion"
import {
  ClockIcon,
  RadioIcon,
  ZapIcon,
  UsersIcon,
  CheckSquareIcon,
  BarChart2Icon,
} from "lucide-react"
import { staggerContainer, fadeUp } from "@/lib/motion"

const features = [
  {
    icon: ClockIcon,
    title: "Shift Tracking",
    description:
      "Clock in and out with auto-detected time slots. Morning, afternoon, evening — the system classifies your shift automatically.",
  },
  {
    icon: RadioIcon,
    title: "Live Session Management",
    description:
      "Simulcast across Shopee, TikTok, and more. Run multiple concurrent sessions within one shift without losing track.",
  },
  {
    icon: ZapIcon,
    title: "Item & Bundle Entry",
    description:
      "Quick-price buttons built for live speed. Add single items or entire bundles in seconds — no typing required.",
  },
  {
    icon: UsersIcon,
    title: "Buyer Management",
    description:
      "Autocomplete search, custom tags, and full purchase history. Every buyer's story in one place.",
  },
  {
    icon: CheckSquareIcon,
    title: "Sales Reconciliation",
    description:
      "Confirm checkouts, flag JoyJoy, or mark returned — individually or in bulk. Admin clarity after every live.",
  },
  {
    icon: BarChart2Icon,
    title: "Reports & Export",
    description:
      "Daily CSV exports and real-time dashboards. Revenue for admins, item counts for sellers — the right data to the right role.",
  },
]

export function Features() {
  const ref = useRef(null)
  const inView = useInView(ref, { once: true, margin: "-80px" })

  return (
    <section id="features" className="bg-white py-[clamp(80px,10vw,120px)] px-6">
      <div className="mx-auto max-w-[1100px]">
        {/* Header */}
        <motion.div
          ref={ref}
          variants={staggerContainer}
          initial="hidden"
          animate={inView ? "visible" : "hidden"}
          className="mb-16 flex flex-col items-center gap-4 text-center"
        >
          <motion.span
            variants={fadeUp}
            className="text-[10px] font-semibold tracking-[0.22em] uppercase text-[oklch(0.518_0.253_323.949)]"
          >
            Features
          </motion.span>
          <motion.h2
            variants={fadeUp}
            className="text-[clamp(28px,4.5vw,46px)] font-light leading-tight tracking-[-0.02em] text-[oklch(0.147_0.004_49.25)]"
          >
            Everything your team needs
            <br className="hidden sm:block" /> during a live.
          </motion.h2>
        </motion.div>

        {/* Grid */}
        <motion.div
          variants={staggerContainer}
          initial="hidden"
          animate={inView ? "visible" : "hidden"}
          className="grid grid-cols-1 gap-px bg-[oklch(0.923_0.003_48.717)] sm:grid-cols-2 lg:grid-cols-3"
        >
          {features.map((f) => {
            const Icon = f.icon
            return (
              <motion.div
                key={f.title}
                variants={fadeUp}
                whileHover={{ y: -3 }}
                transition={{ duration: 0.2 }}
                className="group flex flex-col gap-4 bg-white p-8 transition-all duration-200 hover:bg-[oklch(0.985_0.001_106.423)] cursor-default"
              >
                <div className="flex items-center justify-between">
                  <Icon
                    size={20}
                    className="text-[oklch(0.518_0.253_323.949)] transition-transform duration-300 group-hover:scale-110"
                  />
                  <span className="h-px flex-1 ml-4 bg-[oklch(0.923_0.003_48.717)] transition-all duration-300 group-hover:bg-[oklch(0.518_0.253_323.949/0.3)]" />
                </div>
                <div className="flex flex-col gap-2">
                  <h3 className="text-sm font-semibold tracking-wide text-[oklch(0.147_0.004_49.25)]">
                    {f.title}
                  </h3>
                  <p className="text-sm font-light leading-relaxed text-[oklch(0.553_0.013_58.071)]">
                    {f.description}
                  </p>
                </div>
              </motion.div>
            )
          })}
        </motion.div>
      </div>
    </section>
  )
}
