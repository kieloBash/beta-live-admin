"use client"

import { useRef } from "react"
import { motion, useInView } from "framer-motion"
import { ShieldCheckIcon, RadioIcon, EyeIcon, CheckIcon } from "lucide-react"
import { staggerContainer, fadeUp, glowPulse } from "@/lib/motion"

const roles = [
  {
    icon: ShieldCheckIcon,
    title: "Admin",
    description:
      "Full visibility across the system. Manage users, catalog, and pricing. Reconcile sales, export reports, view audit logs.",
    capabilities: [
      "Manage users & roles",
      "Full revenue & dashboard access",
      "Reconcile & export data",
    ],
    featured: false,
  },
  {
    icon: RadioIcon,
    title: "Seller",
    description:
      "Your live dashboard. Clock in, start a session, and log items and buyers at broadcast speed — no revenue figures shown.",
    capabilities: [
      "Clock in & manage shifts",
      "Record items & transactions",
      "Item-count dashboard only",
    ],
    featured: true,
  },
  {
    icon: EyeIcon,
    title: "Assistant Owner",
    description:
      "Oversight without revenue access. Reconcile items, monitor shifts — categorically denied from any sale or export data.",
    capabilities: [
      "Read-only shift & session view",
      "Reconcile item status",
      "No sale or revenue access",
    ],
    featured: false,
  },
]

export function Roles() {
  const ref = useRef(null)
  const inView = useInView(ref, { once: true, margin: "-80px" })

  return (
    <section id="roles" className="bg-white py-[clamp(80px,10vw,120px)] px-6">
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
            Built for your team
          </motion.span>
          <motion.h2
            variants={fadeUp}
            className="text-[clamp(28px,4.5vw,46px)] font-light leading-tight tracking-[-0.02em] text-[oklch(0.147_0.004_49.25)]"
          >
            One system. Three roles.
          </motion.h2>
        </motion.div>

        {/* Cards */}
        <motion.div
          variants={staggerContainer}
          initial="hidden"
          animate={inView ? "visible" : "hidden"}
          className="grid grid-cols-1 gap-5 md:grid-cols-3"
        >
          {roles.map((role) => {
            const Icon = role.icon
            return (
              <motion.div
                key={role.title}
                variants={fadeUp}
                animate={role.featured ? glowPulse : undefined}
                whileHover={{ y: -4 }}
                transition={{ duration: 0.2 }}
                className={[
                  "relative flex flex-col gap-6 p-8 transition-all duration-200",
                  role.featured
                    ? "border border-[oklch(0.518_0.253_323.949/0.4)] bg-white"
                    : "border border-[oklch(0.923_0.003_48.717)] bg-white hover:border-[oklch(0.518_0.253_323.949/0.3)]",
                ].join(" ")}
              >
                {role.featured && (
                  <div className="absolute -top-px left-6 right-6 h-px bg-gradient-to-r from-transparent via-[oklch(0.518_0.253_323.949)] to-transparent" />
                )}

                <div className="flex items-center gap-3">
                  <div
                    className={[
                      "flex h-9 w-9 items-center justify-center",
                      role.featured
                        ? "bg-[oklch(0.518_0.253_323.949/0.08)]"
                        : "bg-[oklch(0.985_0.001_106.423)]",
                    ].join(" ")}
                  >
                    <Icon
                      size={17}
                      className={
                        role.featured
                          ? "text-[oklch(0.518_0.253_323.949)]"
                          : "text-[oklch(0.553_0.013_58.071)]"
                      }
                    />
                  </div>
                  <h3 className="text-sm font-semibold tracking-widest uppercase text-[oklch(0.147_0.004_49.25)]">
                    {role.title}
                  </h3>
                </div>

                <p className="text-sm font-light leading-relaxed text-[oklch(0.553_0.013_58.071)]">
                  {role.description}
                </p>

                <ul className="flex flex-col gap-2.5">
                  {role.capabilities.map((c) => (
                    <li key={c} className="flex items-start gap-2.5">
                      <CheckIcon
                        size={13}
                        className="mt-0.5 shrink-0 text-[oklch(0.518_0.253_323.949)]"
                      />
                      <span className="text-xs font-light text-[oklch(0.553_0.013_58.071)]">
                        {c}
                      </span>
                    </li>
                  ))}
                </ul>
              </motion.div>
            )
          })}
        </motion.div>
      </div>
    </section>
  )
}
