import type * as React from "react"
import { cva, type VariantProps } from "class-variance-authority"
import { cn } from "cn"
import {
  Button as ButtonPrimitive,
  Link as LinkPrimitive,
  type ButtonProps as ButtonPrimitiveProps,
  type LinkProps as LinkPrimitiveProps,
} from "react-aria-components"

/**
 * Szöveges pirula-gomb térköze (DESIGN.md, Gomb): a külső széltől mérve, a keretet is beleszámolva
 * szöveg felőli oldal 24 px, ikon felőli oldal 16 px, ikon és szöveg között 8 px (gap-2). Minden méretre ugyanaz.
 */
const buttonCva = cva(
  "group/button inline-flex shrink-0 items-center justify-center rounded-full border-(length:--b) border-transparent [--b:--spacing(0.5)] bg-clip-padding text-base font-semibold whitespace-nowrap transition-[color,background-color,border-color,opacity,translate,transform] outline-none select-none focus-visible:border-ring focus-visible:ring-3 focus-visible:ring-ring active:not-aria-[haspopup]:translate-y-px disabled:pointer-events-none disabled:opacity-50 aria-invalid:border-destructive aria-invalid:ring-3 aria-invalid:ring-destructive/20 dark:aria-invalid:border-destructive/50 dark:aria-invalid:ring-destructive/40 [&_svg]:pointer-events-none [&_svg]:shrink-0 [--i:--spacing(4)] [&_svg]:size-(--i)",
  {
    variants: {
      variant: {
        default: "bg-primary text-primary-foreground hover:bg-primary/80",
        outline:
          "border-input bg-background hover:bg-muted hover:text-foreground aria-expanded:bg-muted aria-expanded:text-foreground",
        secondary:
          "bg-secondary text-secondary-foreground hover:bg-[color-mix(in_oklch,var(--secondary),var(--foreground)_5%)] aria-expanded:bg-secondary aria-expanded:text-secondary-foreground",
        ghost:
          "hover:bg-muted hover:text-foreground aria-expanded:bg-muted aria-expanded:text-foreground dark:hover:bg-muted/50",
        destructive:
          "border-destructive bg-transparent text-destructive hover:bg-destructive/10 focus-visible:ring-destructive/20 dark:focus-visible:ring-destructive/40",
        link: "text-primary underline-offset-4 hover:underline",
      },
      size: {
        default:
          "h-(--h) gap-2 [--h:var(--control-h)] [--i:--spacing(5)] px-[calc(var(--space-6)-var(--b))] has-data-[icon=inline-start]:pl-[calc(var(--space-4)-var(--b))] has-data-[icon=inline-end]:pr-[calc(var(--space-4)-var(--b))] [&_svg]:size-(--i)",
        xs: "h-6 gap-1 rounded-[min(var(--radius-md),10px)] px-2 text-xs in-data-[slot=button-group]:rounded-lg has-data-[icon=inline-end]:pr-1.5 has-data-[icon=inline-start]:pl-1.5 [&_svg:not([class*='size-'])]:size-3",
        sm: "h-(--h) gap-2 [--h:--spacing(10)] [--i:--spacing(4)] px-[calc(var(--space-6)-var(--b))] has-data-[icon=inline-start]:pl-[calc(var(--space-4)-var(--b))] has-data-[icon=inline-end]:pr-[calc(var(--space-4)-var(--b))] [&_svg]:size-(--i)",
        lg: "h-(--h) gap-2 text-lg [--h:--spacing(14)] [--i:--spacing(5)] px-[calc(var(--space-6)-var(--b))] has-data-[icon=inline-start]:pl-[calc(var(--space-4)-var(--b))] has-data-[icon=inline-end]:pr-[calc(var(--space-4)-var(--b))] [&_svg]:size-(--i)",
        icon: "size-12",
        "icon-xs":
          "size-6 rounded-[min(var(--radius-md),10px)] in-data-[slot=button-group]:rounded-lg [&_svg:not([class*='size-'])]:size-3",
        "icon-sm": "size-10",
        "icon-lg": "size-14",
      },
    },
    defaultVariants: {
      variant: "default",
      size: "default",
    },
  }
)

function Button({
  className,
  variant = "default",
  size = "default",
  ...props
}: Omit<ButtonPrimitiveProps, "className"> &
  React.RefAttributes<HTMLButtonElement> &
  VariantProps<typeof buttonCva> & {
    className?: string
  }) {
  return (
    <ButtonPrimitive
      data-slot="button"
      data-variant={variant}
      data-size={size}
      className={cn(buttonVariants({ variant, size, className }))}
      {...props}
    />
  )
}

function LinkButton({
  className,
  variant = "default",
  size = "default",
  ...props
}: Omit<LinkPrimitiveProps, "className"> &
  VariantProps<typeof buttonCva> & {
    className?: string
  }) {
  return (
    <LinkPrimitive
      data-slot="button"
      data-variant={variant}
      data-size={size}
      className={cn(buttonVariants({ variant, size, className }))}
      {...props}
    />
  )
}

/** A gomb kinézete más elemre (pl. sima <a>): összefésülve, hogy a változat (pl. az outline kerete) felülírja az alapot. */
function buttonVariants(props?: Parameters<typeof buttonCva>[0]) {
  return cn(buttonCva(props))
}

export { Button, LinkButton, buttonVariants }

