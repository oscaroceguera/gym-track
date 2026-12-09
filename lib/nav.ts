import {
  Apple,
  ChartLine,
  Dumbbell,
  House,
  type LucideIcon,
} from "lucide-react";

export type NavItem = { label: string; href: string; icon: LucideIcon };

export const navItems: NavItem[] = [
  { label: "Dashboard", href: "/", icon: House },
  { label: "Entrenamientos", href: "/entrenamientos", icon: Dumbbell },
  { label: "Progreso", href: "/progreso", icon: ChartLine },
  { label: "Nutrición", href: "/nutricion", icon: Apple },
];

/** `/` matches only itself; other hrefs match themselves and their sub-paths. */
export function isActiveRoute(pathname: string, href: string): boolean {
  if (href === "/") return pathname === "/";
  return pathname === href || pathname.startsWith(`${href}/`);
}
