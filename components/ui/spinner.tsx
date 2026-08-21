import { cn } from "@/lib/utils";

type SpinnerSize = "xs" | "sm" | "md" | "lg"

const sizeMap: Record<SpinnerSize, { svg: string; stroke: string }> = {
    xs: { svg: "size-3.5", stroke: "2.5" },
    sm: { svg: "size-4", stroke: "2.5" },
    md: { svg: "size-6", stroke: "2" },
    lg: { svg: "size-10", stroke: "1.5" },
}

interface SpinnerProps {
    size?: SpinnerSize
    className?: string
}

export function Spinner({ size = "md", className }: SpinnerProps) {
    const { svg, stroke } = sizeMap[size]

    return (
        <svg
            viewBox="0 0 36 36"
            fill="none"
            xmlns="http://www.w3.org/2000/svg"
            className={cn("animate-spin", svg, className)}
            aria-label="Loading"
            role="status"
        >
            {/* Track */}
            <circle
                cx="18"
                cy="18"
                r="14"
                stroke="oklch(0.923 0.003 48.717)"
                strokeWidth={stroke}
                strokeLinecap="round"
            />
            {/* Active arc — gradient effect via two overlapping arcs */}
            <circle
                cx="18"
                cy="18"
                r="14"
                stroke="url(#spinner-gradient)"
                strokeWidth={stroke}
                strokeLinecap="round"
                strokeDasharray="22 66"
                strokeDashoffset="0"
            />
            <defs>
                <linearGradient id="spinner-gradient" x1="36" y1="18" x2="18" y2="36" gradientUnits="userSpaceOnUse">
                    <stop stopColor="oklch(0.518 0.253 323.949)" />
                    <stop offset="1" stopColor="oklch(0.823 0.12 346.018)" stopOpacity="0.3" />
                </linearGradient>
            </defs>
        </svg>
    )
}