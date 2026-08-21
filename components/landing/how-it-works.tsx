"use client"

import { useRef } from "react"
import { motion, useInView } from "framer-motion"
import { staggerContainer, fadeUp, drawLine } from "@/lib/motion"

const steps = [
  {
    number: "01",
    title: "Clock In",
    description:
      "Sellers clock into their shift — or start a live session and the system handles it automatically. No separate step needed.",
  },
  {
    number: "02",
    title: "Sell Live",
    description:
      "Add items to buyers in real time. Bundles, COD, Payment First — all handled in a few taps during the broadcast.",
  },
  {
    number: "03",
    title: "Reconcile",
    description:
      "Admin reviews seller claims against actual platform checkouts. Confirm, flag, or return items — individually or in bulk.",
  },
]

export function HowItWorks() {
  const ref = useRef(null)
  const lineRef = useRef(null)
  const inView = useInView(ref, { once: true, margin: "-80px" })
  const lineInView = useInView(lineRef, { once: true, margin: "-80px" })

  return (
    <section
      id="how-it-works"
      className="bg-[oklch(0.985_0.001_106.423)] py-[clamp(80px,10vw,120px)] px-6"
    >
      <div className="mx-auto max-w-[1100px]">
        {/* Header */}
        <motion.div
          ref={ref}
          variants={staggerContainer}
          initial="hidden"
          animate={inView ? "visible" : "hidden"}
          className="mb-20 flex flex-col items-center gap-4 text-center"
        >
          <motion.span
            variants={fadeUp}
            className="text-[10px] font-semibold tracking-[0.22em] uppercase text-[oklch(0.518_0.253_323.949)]"
          >
            How it works
          </motion.span>
          <motion.h2
            variants={fadeUp}
            className="text-[clamp(28px,4.5vw,46px)] font-light leading-tight tracking-[-0.02em] text-[oklch(0.147_0.004_49.25)]"
          >
            From clock-in to reconciliation.
          </motion.h2>
        </motion.div>

        {/* Steps */}
        <div className="relative">
          {/* Connector line — desktop only */}
          <div
            ref={lineRef}
            className="absolute top-8 left-0 right-0 hidden items-center justify-center lg:flex"
            style={{ paddingLeft: "16.5%", paddingRight: "16.5%" }}
          >
            <motion.div
              variants={drawLine}
              initial="hidden"
              animate={lineInView ? "visible" : "hidden"}
              className="h-px flex-1 origin-left bg-[oklch(0.518_0.253_323.949/0.25)]"
              style={{
                backgroundImage:
                  "repeating-linear-gradient(to right, oklch(0.518 0.253 323.949 / 0.35) 0, oklch(0.518 0.253 323.949 / 0.35) 6px, transparent 6px, transparent 14px)",
              }}
            />
          </div>

          <motion.div
            variants={staggerContainer}
            initial="hidden"
            animate={inView ? "visible" : "hidden"}
            className="grid grid-cols-1 gap-12 lg:grid-cols-3"
          >
            {steps.map((step) => (
              <motion.div
                key={step.number}
                variants={fadeUp}
                className="flex flex-col items-center gap-5 text-center lg:items-start lg:text-left"
              >
                {/* Number bubble */}
                <div className="relative flex h-16 w-16 items-center justify-center border border-[oklch(0.923_0.003_48.717)] bg-white">
                  <span className="text-xs font-semibold tracking-widest text-[oklch(0.518_0.253_323.949)]">
                    {step.number}
                  </span>
                </div>

                <div className="flex flex-col gap-2">
                  <h3 className="text-base font-semibold tracking-wide text-[oklch(0.147_0.004_49.25)]">
                    {step.title}
                  </h3>
                  <p className="text-sm font-light leading-relaxed text-[oklch(0.553_0.013_58.071)]">
                    {step.description}
                  </p>
                </div>
              </motion.div>
            ))}
          </motion.div>
        </div>
      </div>
    </section>
  )
}
