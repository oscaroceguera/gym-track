import { LogOut, UserRound } from "lucide-react";
import Link from "next/link";
import { Button } from "@/components/ui/button";
import { logout } from "@/lib/auth/actions";
import { requireUser } from "@/lib/auth/session";

export async function AccountBar() {
  const user = await requireUser();

  return (
    <div className="flex items-center justify-between gap-2 px-4 pt-4">
      <Link
        href="/cuenta"
        aria-label={`Cuenta (${user.email})`}
        className="flex min-h-11 min-w-0 items-center gap-2 rounded-md text-sm text-muted-foreground outline-none hover:text-foreground focus-visible:ring-3 focus-visible:ring-ring/50"
      >
        <UserRound aria-hidden className="size-4 shrink-0" />
        <span className="truncate">{user.email}</span>
      </Link>
      <form action={logout}>
        <Button type="submit" variant="ghost" className="h-11 px-3">
          <LogOut aria-hidden />
          Cerrar sesión
        </Button>
      </form>
    </div>
  );
}
