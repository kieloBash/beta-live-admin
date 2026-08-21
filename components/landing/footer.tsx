import Link from "next/link"

export function Footer() {
  return (
    <footer className="border-t border-[oklch(0.923_0.003_48.717)] bg-white">
      <div className="mx-auto max-w-[1100px] px-6 py-12">
        <div className="flex flex-col gap-8 sm:flex-row sm:items-start sm:justify-between">
          {/* Brand */}
          <div className="flex flex-col gap-2">
            <Link href="/" className="flex items-center gap-1.5">
              <span className="text-sm font-semibold tracking-widest uppercase text-[oklch(0.147_0.004_49.25)]">
                Live
              </span>
              <span className="size-1.5 rounded-full bg-[oklch(0.518_0.253_323.949)]" />
              <span className="text-sm font-semibold tracking-widest uppercase text-[oklch(0.147_0.004_49.25)]">
                Admin
              </span>
            </Link>
            <p className="text-xs font-light text-[oklch(0.553_0.013_58.071)]">
              Built for live-selling teams.
            </p>
          </div>

          {/* Links */}
          <nav className="flex flex-col gap-3 sm:items-end">
            {[
              { label: "Features", href: "#features" },
              { label: "How it works", href: "#how-it-works" },
              { label: "Sign in", href: "/login" },
            ].map((l) => (
              <a
                key={l.href}
                href={l.href}
                className="text-xs tracking-wide text-[oklch(0.553_0.013_58.071)] hover:text-[oklch(0.518_0.253_323.949)] transition-colors"
              >
                {l.label}
              </a>
            ))}
          </nav>
        </div>

        {/* Bottom */}
        <div className="mt-10 pt-6 border-t border-[oklch(0.923_0.003_48.717)]">
          <p className="text-[10px] tracking-wide text-[oklch(0.553_0.013_58.071)]">
            © 2025 LiveAdmin. All rights reserved.
          </p>
        </div>
      </div>
    </footer>
  )
}
