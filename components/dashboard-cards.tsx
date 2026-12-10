import { ChevronRight } from "lucide-react";
import Link from "next/link";
import type { ReactNode } from "react";
import { buttonVariants } from "@/components/ui/button";
import { historyCard } from "@/components/workout-card";
import { cn } from "@/lib/utils";

/** A dashboard section: title plus its card(s). */
export function DashboardSection({
  title,
  children,
}: {
  title: string;
  children: ReactNode;
}) {
  return (
    <section className="flex flex-col gap-2">
      <h2 className="text-sm font-semibold text-muted-foreground">{title}</h2>
      {children}
    </section>
  );
}

/** A card that links to where the data lives. */
export function LinkCard({
  href,
  children,
}: {
  href: string;
  children: ReactNode;
}) {
  return (
    <Link href={href} className={historyCard}>
      <span className="flex-1">{children}</span>
      <ChevronRight
        aria-hidden
        className="size-5 shrink-0 text-muted-foreground"
      />
    </Link>
  );
}

/** No data yet: a short message and the action that creates it. */
export function EmptyCard({
  message,
  action,
  href,
}: {
  message: string;
  action: string;
  href: string;
}) {
  return (
    <div className="flex flex-col gap-3 rounded-xl border border-dashed p-4">
      <p className="text-muted-foreground">{message}</p>
      <Link
        href={href}
        className={cn(buttonVariants({ variant: "outline" }), "h-12 text-base")}
      >
        {action}
      </Link>
    </div>
  );
}
