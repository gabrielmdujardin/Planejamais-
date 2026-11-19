import * as React from "react"
import { LucideIcon, FolderOpen } from "lucide-react"
import { type VariantProps } from "class-variance-authority"
import { cn } from "@/lib/utils"
import { Button } from "@/components/ui/button"
import { emptyStateVariants } from "@/lib/design-system"

export interface EmptyStateProps
  extends React.HTMLAttributes<HTMLDivElement>,
    VariantProps<typeof emptyStateVariants> {
  icon?: LucideIcon
  title: string
  description?: string
  actionLabel?: string
  onAction?: () => void
  actionHref?: string
  secondaryActionLabel?: string
  onSecondaryAction?: () => void
}

export function EmptyState({
  icon: Icon = FolderOpen,
  title,
  description,
  actionLabel,
  onAction,
  actionHref,
  secondaryActionLabel,
  onSecondaryAction,
  size,
  variant,
  className,
  children,
  ...props
}: EmptyStateProps) {
  return (
    <div
      role="status"
      aria-label={title}
      className={cn(emptyStateVariants({ size, variant, className }))}
      {...props}
    >
      <div className="flex h-11 w-11 items-center justify-center rounded-full bg-secondary text-primary mb-3.5 ring-1 ring-border/70">
        <Icon className="h-5 w-5" aria-hidden="true" />
      </div>

      <h3 className="text-[15px] font-semibold text-foreground tracking-tight mb-1">
        {title}
      </h3>

      {description && (
        <p className="text-xs sm:text-sm text-muted-foreground max-w-sm mb-5 leading-relaxed">
          {description}
        </p>
      )}

      {(actionLabel || secondaryActionLabel || children) && (
        <div className="flex flex-wrap items-center justify-center gap-2">
          {secondaryActionLabel && (
            <Button variant="outline" size="sm" onClick={onSecondaryAction}>
              {secondaryActionLabel}
            </Button>
          )}

          {actionLabel && (
            <div>
              {actionHref ? (
                <Button asChild size="sm">
                  <a href={actionHref}>{actionLabel}</a>
                </Button>
              ) : (
                <Button onClick={onAction} size="sm">
                  {actionLabel}
                </Button>
              )}
            </div>
          )}

          {children}
        </div>
      )}
    </div>
  )
}
