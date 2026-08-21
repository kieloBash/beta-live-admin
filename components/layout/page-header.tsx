import { cn } from "@/lib/utils"

interface PageHeaderProps {
    label?: string
    title: string
    description?: string
    action?: React.ReactNode
    className?: string
}

export function PageHeader({ label, title, description, action, className }: PageHeaderProps) {
    return (
        <div className={cn("flex items-start justify-between gap-4 mb-8", className)}>
            <div className="flex flex-col gap-1">
                {label && (
                    <span className="text-[10px] font-semibold tracking-[0.18em] uppercase text-[oklch(0.518_0.253_323.949)]">
                        {label}
                    </span>
                )}
                <h1 className="text-xl font-light tracking-tight text-[oklch(0.147_0.004_49.25)]">
                    {title}
                </h1>
                {description && (
                    <p className="text-xs font-light text-[oklch(0.553_0.013_58.071)]">
                        {description}
                    </p>
                )}
            </div>
            {action && <div className="shrink-0">{action}</div>}
        </div>
    )
}