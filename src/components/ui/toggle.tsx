import { cva, type VariantProps } from "class-variance-authority"
import { cn } from "cn"
import {
  ToggleButton as TogglePrimitive,
  type ToggleButtonProps,
} from "react-aria-components"

const toggleVariants = cva(
  "group/toggle inline-flex items-center justify-center gap-1 rounded-full has-[>.sr-only]:aspect-square has-[>.sr-only]:px-0! text-base font-semibold whitespace-nowrap transition-[color,background-color,border-color,opacity,translate,transform] outline-none hover:bg-muted hover:text-foreground focus-visible:border-ring focus-visible:ring-3 focus-visible:ring-ring disabled:pointer-events-none disabled:opacity-50 aria-invalid:border-destructive aria-invalid:ring-destructive/20 aria-pressed:bg-card aria-pressed:text-primary aria-pressed:ring-2 aria-pressed:ring-inset aria-pressed:ring-primary dark:aria-invalid:ring-destructive/40 data-selected:bg-card data-selected:text-primary data-selected:ring-2 data-selected:ring-inset data-selected:ring-primary [&_svg]:pointer-events-none [&_svg]:shrink-0 [--i:--spacing(4)] [&_svg]:size-(--i)",
  {
    variants: {
      variant: {
        default: "bg-transparent",
        outline: "border-2 border-input bg-transparent hover:bg-muted",
      },
      size: {
        default:
          "h-(--h) min-w-(--h) gap-2 [--h:var(--control-h)] [--i:--spacing(5)] px-[calc(var(--h)/2)] has-data-[icon=inline-start]:pl-[calc((var(--h)-var(--i))/2)] has-data-[icon=inline-end]:pr-[calc((var(--h)-var(--i))/2)] [&_svg]:size-(--i)",
        sm: "h-(--h) min-w-(--h) gap-2 [--h:--spacing(10)] [--i:--spacing(5)] px-[calc(var(--h)/2)] has-data-[icon=inline-start]:pl-[calc((var(--h)-var(--i))/2)] has-data-[icon=inline-end]:pr-[calc((var(--h)-var(--i))/2)] [&_svg]:size-(--i)",
        lg: "h-(--h) min-w-(--h) gap-2 [--h:--spacing(12)] [--i:--spacing(5)] px-[calc(var(--h)/2)] has-data-[icon=inline-start]:pl-[calc((var(--h)-var(--i))/2)] has-data-[icon=inline-end]:pr-[calc((var(--h)-var(--i))/2)] [&_svg]:size-(--i)",
      },
    },
    defaultVariants: {
      variant: "default",
      size: "default",
    },
  }
)

function Toggle({
  className,
  variant = "default",
  size = "default",
  ...props
}: ToggleButtonProps & VariantProps<typeof toggleVariants>) {
  return (
    <TogglePrimitive
      data-slot="toggle"
      className={cn(toggleVariants({ variant, size, className }))}
      {...props}
    />
  )
}

export { Toggle, toggleVariants }

