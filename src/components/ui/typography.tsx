import type * as React from "react"
import { cva, type VariantProps } from "class-variance-authority"
import { cn } from "cn"

/** Betűszerepek: minden cím és szöveg ezekből jön, oldalon nincs saját méret. */
const textVariants = cva("text-pretty", {
  variants: {
    role: {
      display: "font-heading text-display font-extrabold md:text-display-md lg:text-display-lg text-balance",
      title: "font-heading text-title font-extrabold md:text-title-md text-balance",
      heading: "font-heading text-heading font-bold text-balance",
      subheading: "text-subheading font-semibold",
      body: "text-body",
      label: "text-sm font-semibold",
      meta: "text-sm text-muted-foreground",
    },
  },
  defaultVariants: { role: "body" },
})

type TextProps = React.HTMLAttributes<HTMLElement> &
  VariantProps<typeof textVariants> & {
    as?: "h1" | "h2" | "h3" | "h4" | "p" | "span" | "div"
  }

function Text({ as: Tag = "p", role, className, ...props }: TextProps) {
  return <Tag data-slot="text" className={cn(textVariants({ role }), className)} {...props} />
}

export { Text, textVariants }
