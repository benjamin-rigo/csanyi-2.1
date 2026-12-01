import { cn } from "@/lib/utils"
import { composeRenderProps, Link as LinkPrimitive, type LinkProps } from "react-aria-components"

/** Szöveges link (a gombnak látszó link a LinkButton). Href nélkül is működik: onPress-szel művelet. */
function TextLink({ className, ...props }: LinkProps) {
  return (
    <LinkPrimitive
      data-slot="text-link"
      className={composeRenderProps(className, (className) =>
        cn(
          "cursor-pointer rounded-sm font-semibold text-primary underline underline-offset-4 outline-none hover:decoration-2 data-[disabled]:cursor-not-allowed data-[disabled]:no-underline data-[disabled]:opacity-50 data-focus-visible:ring-3 data-focus-visible:ring-ring data-focus-visible:ring-offset-2 data-focus-visible:ring-offset-background",
          className
        )
      )}
      {...props}
    />
  )
}

export { TextLink }
