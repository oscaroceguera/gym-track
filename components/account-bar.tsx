import { LogOut } from "lucide-react";
import { Button } from "@/components/ui/button";
import { logout } from "@/lib/auth/actions";
import { requireUser } from "@/lib/auth/session";

export async function AccountBar() {
  const user = await requireUser();

  return (
    <div className="flex items-center justify-between gap-2 px-4 pt-4">
      <p className="truncate text-sm text-muted-foreground">{user.email}</p>
      <form action={logout}>
        <Button type="submit" variant="ghost" className="h-11 px-3">
          <LogOut aria-hidden />
          Cerrar sesión
        </Button>
      </form>
    </div>
  );
}
