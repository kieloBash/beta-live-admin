"use client"

import { motion } from "framer-motion"
import { Spinner } from "@/components/ui/spinner"

export default function Loading() {
    return (
        <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ duration: 0.3, ease: "easeOut" }}
            className="fixed inset-0 z-50 flex flex-col items-center justify-center gap-6 bg-white"
        >
            {/* Wordmark */}
            <motion.div
                initial={{ opacity: 0, y: 8 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.4, delay: 0.05 }}
                className="flex items-center gap-1.5"
            >
                <span className="text-sm font-semibold tracking-widest uppercase text-[oklch(0.147_0.004_49.25)]">
                    Live
                </span>
                {/* Pulsing dot */}
                <motion.span
                    animate={{ scale: [1, 1.5, 1], opacity: [1, 0.5, 1] }}
                    transition={{ duration: 1.6, repeat: Infinity, ease: "easeInOut" }}
                    className="size-1.5 rounded-full bg-[oklch(0.518_0.253_323.949)]"
                />
                <span className="text-sm font-semibold tracking-widest uppercase text-[oklch(0.147_0.004_49.25)]">
                    Admin
                </span>
            </motion.div>

            {/* Spinner */}
            <motion.div
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                transition={{ duration: 0.3, delay: 0.15 }}
            >
                <Spinner size="md" />
            </motion.div>
        </motion.div>
    )
}