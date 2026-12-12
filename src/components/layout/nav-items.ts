import { CalendarCheck, Home, Package, Users, UtensilsCrossed, BookOpen, type LucideIcon } from "lucide-react";

export type NavItem = { href: string; label: string; icon: LucideIcon; mobile: boolean };

// 5 tabs; Family is reached from the header avatar (no desktop layout — app is fixed to the 430px Figma column).
export const NAV_ITEMS: NavItem[] = [
  { href: "/home", label: "Home", icon: Home, mobile: true },
  { href: "/activity-plan", label: "Activity", icon: CalendarCheck, mobile: true },
  { href: "/inventory", label: "Inventory", icon: Package, mobile: true },
  { href: "/meal-plan", label: "Meals", icon: UtensilsCrossed, mobile: true },
  { href: "/articles", label: "Library", icon: BookOpen, mobile: true },
  { href: "/family", label: "Family", icon: Users, mobile: false },
];
