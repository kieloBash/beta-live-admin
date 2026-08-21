"use client"

import { useState } from "react"
import Link from "next/link"
import { motion, AnimatePresence } from "framer-motion"
import { EyeIcon, EyeOffIcon, ArrowRightIcon, LoaderIcon } from "lucide-react"
import { Controller, useForm } from "react-hook-form"
import { zodResolver } from "@hookform/resolvers/zod"
import axios from "axios"
import { Input } from "@/components/ui/input"
import { Button } from "@/components/ui/button"
import { Field, FieldError, FieldLabel } from "@/components/ui/field"
import type { LoginInput } from "@/features/auth"
import { loginSchema, useLogin } from "@/features/auth"
import {
  staggerContainer,
  fadeUp,
  fadeLeft,
  fadeRight,
  shake,
} from "@/lib/motion"

const chips = [
  { label: "Shift Tracking", rotate: "-2deg", top: "18%", left: "8%" },
  { label: "Live Sessions", rotate: "1.5deg", top: "48%", left: "4%" },
  { label: "Reconciliation", rotate: "-1deg", top: "72%", left: "12%" },
]

function getErrorMessage(error: unknown): string | null {
  if (!error) return null
  if (axios.isAxiosError(error)) {
    return error.response?.data?.error ?? "Login failed"
  }
  if (error instanceof Error) return error.message
  return "Login failed"
}

export function LoginCard() {
  const [showPassword, setShowPassword] = useState(false)
  const [shaking, setShaking] = useState(false)

  const { mutate: login, isPending, error } = useLogin()

  const form = useForm<LoginInput>({
    resolver: zodResolver(loginSchema),
    defaultValues: { identifier: "", password: "" },
  })

  function onSubmit(data: LoginInput) {
    login(data, {
      onError: () => {
        setShaking(true)
        setTimeout(() => setShaking(false), 600)
      },
    })
  }

  // Trigger shake on client-side validation failure too
  function onInvalid() {
    setShaking(true)
    setTimeout(() => setShaking(false), 600)
  }

  const serverError = getErrorMessage(error)

  return (
    <div className="flex min-h-screen w-full">

      {/* ── Left Panel (desktop only) ── */}
      <motion.div
        variants={fadeLeft}
        initial="hidden"
        animate="visible"
        className="relative hidden w-[45%] shrink-0 flex-col items-center justify-center overflow-hidden lg:flex"
        style={{
          background:
            "linear-gradient(135deg, oklch(0.518 0.253 323.949) 0%, oklch(0.592 0.249 0.584) 60%, oklch(0.459 0.187 3.815) 100%)",
        }}
      >
        {/* Mesh overlays */}
        <div className="pointer-events-none absolute inset-0 bg-[radial-gradient(ellipse_at_30%_20%,oklch(1_0_0/0.08)_0%,transparent_60%)]" />
        <div className="pointer-events-none absolute inset-0 bg-[radial-gradient(ellipse_at_80%_80%,oklch(0_0_0/0.12)_0%,transparent_60%)]" />

        {/* Logo + tagline */}
        <div className="relative z-10 flex flex-col items-center gap-4 px-12 text-center">
          <div className="flex items-center gap-1.5 mb-2">
            <span className="text-2xl font-light tracking-[0.18em] uppercase text-white/90">Live</span>
            <span className="size-2 rounded-full bg-white/60" />
            <span className="text-2xl font-light tracking-[0.18em] uppercase text-white/90">Admin</span>
          </div>
          <p className="text-sm font-light tracking-wide text-white/70">
            Your live-selling command center.
          </p>
        </div>

        {/* Floating chips */}
        {chips.map((chip, i) => (
          <motion.div
            key={chip.label}
            animate={{
              y: [0, i % 2 === 0 ? -10 : -14, 0],
              transition: { duration: 4 + i * 1, repeat: Infinity, ease: "easeInOut" },
            }}
            className="absolute flex items-center gap-2 border border-white/20 bg-white/10 px-3.5 py-2 text-xs font-medium tracking-wide text-white/80 backdrop-blur-sm"
            style={{ top: chip.top, left: chip.left, rotate: chip.rotate }}
          >
            <span className="size-1.5 rounded-full bg-white/50" />
            {chip.label}
          </motion.div>
        ))}

        <div className="pointer-events-none absolute bottom-0 left-0 right-0 h-32 bg-gradient-to-t from-black/10 to-transparent" />
      </motion.div>

      {/* ── Right Panel ── */}
      <motion.div
        variants={fadeRight}
        initial="hidden"
        animate="visible"
        className="flex flex-1 flex-col items-center justify-center bg-white px-6 py-16"
      >
        {/* Mobile logo */}
        <div className="mb-10 flex items-center gap-1.5 lg:hidden">
          <span className="text-sm font-semibold tracking-widest uppercase text-[oklch(0.147_0.004_49.25)]">Live</span>
          <span className="size-1.5 rounded-full bg-[oklch(0.518_0.253_323.949)]" />
          <span className="text-sm font-semibold tracking-widest uppercase text-[oklch(0.147_0.004_49.25)]">Admin</span>
        </div>

        {/* Shake wrapper */}
        <AnimatePresence mode="wait">
          <motion.div
            key={shaking ? "shaking" : "idle"}
            animate={shaking ? "shake" : undefined}
            variants={shake}
            className="w-full max-w-[400px]"
          >
            <motion.div
              variants={staggerContainer}
              initial="hidden"
              animate="visible"
              className="flex flex-col gap-8"
            >
              {/* Heading */}
              <motion.div variants={fadeUp} className="flex flex-col gap-1.5">
                <h1 className="text-[clamp(26px,4vw,34px)] font-light tracking-[-0.02em] text-[oklch(0.147_0.004_49.25)]">
                  Welcome back.
                </h1>
                <p className="text-sm font-light text-[oklch(0.553_0.013_58.071)]">
                  Sign in to your account.
                </p>
              </motion.div>

              {/* Server error banner */}
              <AnimatePresence>
                {serverError && (
                  <motion.div
                    initial={{ opacity: 0, y: -6 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, y: -6 }}
                    transition={{ duration: 0.2 }}
                    className="px-3 py-2.5 bg-destructive/8 border border-destructive/20 text-destructive text-xs leading-relaxed -mt-2"
                  >
                    {serverError}
                  </motion.div>
                )}
              </AnimatePresence>

              {/* Form */}
              <form
                onSubmit={form.handleSubmit(onSubmit, onInvalid)}
                className="flex flex-col gap-6"
                noValidate
              >
                {/* Identifier */}
                <motion.div variants={fadeUp}>
                  <Controller
                    name="identifier"
                    control={form.control}
                    render={({ field, fieldState }) => (
                      <Field data-invalid={fieldState.invalid}>
                        <FieldLabel htmlFor={field.name}>
                          Email or username
                        </FieldLabel>
                        <Input
                          {...field}
                          id={field.name}
                          type="text"
                          autoComplete="username"
                          placeholder="you@example.com or johndoe"
                          aria-invalid={fieldState.invalid}
                          disabled={isPending}
                        />
                        {fieldState.invalid && (
                          <FieldError errors={[fieldState.error]} />
                        )}
                      </Field>
                    )}
                  />
                </motion.div>

                {/* Password */}
                <motion.div variants={fadeUp}>
                  <Controller
                    name="password"
                    control={form.control}
                    render={({ field, fieldState }) => (
                      <Field data-invalid={fieldState.invalid}>
                        <FieldLabel htmlFor={field.name}>Password</FieldLabel>
                        <div className="relative">
                          <Input
                            {...field}
                            id={field.name}
                            type={showPassword ? "text" : "password"}
                            autoComplete="current-password"
                            placeholder="••••••••"
                            aria-invalid={fieldState.invalid}
                            disabled={isPending}
                            className="pr-10"
                          />
                          <button
                            type="button"
                            onClick={() => setShowPassword((v) => !v)}
                            disabled={isPending}
                            className="absolute right-0 top-1/2 -translate-y-1/2 flex h-10 w-10 items-center justify-center text-[oklch(0.553_0.013_58.071)] hover:text-[oklch(0.147_0.004_49.25)] transition-colors disabled:pointer-events-none"
                            aria-label={showPassword ? "Hide password" : "Show password"}
                          >
                            {showPassword
                              ? <EyeOffIcon size={14} />
                              : <EyeIcon size={14} />}
                          </button>
                        </div>
                        {fieldState.invalid && (
                          <FieldError errors={[fieldState.error]} />
                        )}
                      </Field>
                    )}
                  />
                </motion.div>

                {/* Submit */}
                <motion.div variants={fadeUp}>
                  <motion.button
                    type="submit"
                    disabled={isPending}
                    whileHover={{ scale: isPending ? 1 : 1.01, opacity: isPending ? 1 : 0.92 }}
                    whileTap={{ scale: isPending ? 1 : 0.98 }}
                    className="flex w-full items-center justify-center gap-2 bg-gradient-to-r from-[oklch(0.518_0.253_323.949)] to-[oklch(0.592_0.249_0.584)] py-3.5 text-xs font-semibold tracking-widest uppercase text-white disabled:opacity-60 transition-opacity"
                  >
                    {isPending ? (
                      <>
                        <LoaderIcon size={13} className="animate-spin" />
                        Signing in…
                      </>
                    ) : (
                      <>
                        Sign in
                        <ArrowRightIcon size={13} />
                      </>
                    )}
                  </motion.button>
                </motion.div>
              </form>

              {/* Footer */}
              <motion.div
                variants={fadeUp}
                className="flex flex-col items-center gap-4"
              >
                <button
                  type="button"
                  className="self-end text-[10px] tracking-wide text-[oklch(0.553_0.013_58.071)] hover:text-[oklch(0.518_0.253_323.949)] transition-colors"
                >
                  Forgot your password?
                </button>

                <div className="w-full border-t border-[oklch(0.923_0.003_48.717)]" />

                <p className="text-center text-[10px] font-light leading-relaxed text-[oklch(0.553_0.013_58.071/0.7)]">
                  No public registration.
                  <br />
                  Contact your admin for access.
                </p>

                <Link
                  href="/"
                  className="text-[10px] tracking-wide text-[oklch(0.553_0.013_58.071)] hover:text-[oklch(0.518_0.253_323.949)] transition-colors"
                >
                  ← Back to home
                </Link>
              </motion.div>
            </motion.div>
          </motion.div>
        </AnimatePresence>
      </motion.div>
    </div>
  )
}