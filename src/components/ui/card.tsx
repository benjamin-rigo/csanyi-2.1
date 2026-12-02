import * as React from "react"
import { cn } from "cn"

function Card({
  className,
  size = "default",
  cover,
  raised,
  ...props
}: React.ComponentProps<"div"> & { size?: "default" | "sm"; cover?: boolean; raised?: boolean }) {
  return (
    <div
      data-slot="card"
      data-size={size}
      data-cover={cover || undefined}
      data-raised={raised || undefined}
      className={cn(
        // raised: kártya egy panelen vagy ablakon (DESIGN.md, Elevation: a panel színénél egy fokkal eltérő tömör felület).
        "data-raised:bg-raised",
        // cover: a kép, a fátyol és a tartalom egy rácscellában egymáson (mint a főoldal téma-csempéje);
        // a képen csak világos szöveg áll, halvány szürke nem (DESIGN.md, Szöveg a képen).
        "data-cover:grid data-cover:py-0 data-cover:*:col-start-1 data-cover:*:row-start-1 data-cover:*:[img:first-child]:rounded-none data-cover:**:data-[slot=card-description]:text-foreground",
        "group/card flex flex-col gap-(--card-spacing) overflow-hidden rounded-xl bg-card py-(--card-spacing) text-sm text-card-foreground [--card-spacing:--spacing(4)] has-data-[slot=card-footer]:pb-0 has-[>img:first-child]:pt-0 has-[>.project-thumb:first-child]:pt-0 data-[size=sm]:[--card-spacing:--spacing(3)] data-[size=sm]:has-data-[slot=card-footer]:pb-0 *:[img:first-child]:rounded-t-xl *:[img:last-child]:rounded-b-xl",
        className
      )}
      {...props}
    />
  )
}

function CardHeader({ className, ...props }: React.ComponentProps<"div">) {
  return (
    <div
      data-slot="card-header"
      className={cn(
        "group/card-header @container/card-header grid auto-rows-min items-start gap-x-tight gap-y-snug rounded-t-xl px-(--card-spacing) has-data-[slot=card-action]:grid-cols-[1fr_auto] has-data-[slot=card-description]:grid-rows-[auto_auto] [.border-b]:pb-(--card-spacing)",
        className
      )}
      {...props}
    />
  )
}

function CardTitle({ className, ...props }: React.ComponentProps<"div">) {
  return (
    <div
      data-slot="card-title"
      className={cn(
        "text-subheading font-semibold",
        className
      )}
      {...props}
    />
  )
}

function CardDescription({ className, ...props }: React.ComponentProps<"div">) {
  return (
    <div
      data-slot="card-description"
      className={cn("text-sm text-muted-foreground", className)}
      {...props}
    />
  )
}

function CardAction({ className, ...props }: React.ComponentProps<"div">) {
  return (
    <div
      data-slot="card-action"
      className={cn(
        "col-start-2 row-span-2 row-start-1 self-start justify-self-end",
        className
      )}
      {...props}
    />
  )
}

function CardContent({ className, ...props }: React.ComponentProps<"div">) {
  return (
    <div
      data-slot="card-content"
      className={cn("px-(--card-spacing)", className)}
      {...props}
    />
  )
}

function CardFooter({ className, ...props }: React.ComponentProps<"div">) {
  return (
    <div
      data-slot="card-footer"
      className={cn(
        "flex items-center rounded-b-xl border-t bg-muted/50 p-(--card-spacing)",
        className
      )}
      {...props}
    />
  )
}

export {
  Card,
  CardHeader,
  CardFooter,
  CardTitle,
  CardAction,
  CardDescription,
  CardContent,
}

