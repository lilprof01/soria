"use client";

import { CalendarCheck, Home, UserRound, Users } from "lucide-react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import type { Role } from "@/generated/prisma/enums";
import { roleLabel } from "@/lib/roles";
import { cn } from "@/lib/utils";
import { SignOutButton } from "./sign-out";

type Item = { href: string; label: string; icon: typeof Home; roles?: Role[] };

// Later steps add content editors and images (admins).
const items: Item[] = [
  { href: "/admin", label: "Overview", icon: Home },
  { href: "/admin/bookings", label: "Bookings", icon: CalendarCheck },
  { href: "/admin/users", label: "Team", icon: Users, roles: ["SUPER_ADMIN", "ADMIN"] },
  { href: "/admin/account", label: "Account", icon: UserRound },
];

export function AdminNav({ name, role }: { name: string; role: Role }) {
  const pathname = usePathname();
  return (
    <nav className="flex flex-1 flex-col gap-4">
      <ul className="flex gap-1 overflow-x-auto md:flex-col">
        {items
          .filter((item) => !item.roles || item.roles.includes(role))
          .map(({ href, label, icon: Icon }) => {
            const active = href === "/admin" ? pathname === href : pathname.startsWith(href);
            return (
              <li key={href}>
                <Link
                  href={href}
                  aria-current={active ? "page" : undefined}
                  className={cn(
                    "flex h-10 items-center gap-3 px-3 text-[15px] whitespace-nowrap transition-colors",
                    active ? "bg-accent text-on-accent" : "hover:bg-surface-2",
                  )}
                >
                  <Icon className="size-4" />
                  {label}
                </Link>
              </li>
            );
          })}
      </ul>
      <div className="hidden flex-col gap-3 md:mt-auto md:flex">
        <p className="text-[14px]">
          {name}
          <span className="block text-[13px] text-muted">{roleLabel[role]}</span>
        </p>
        <SignOutButton className="flex items-center gap-2 self-start text-[14px] text-muted transition-colors hover:text-ink">
          Sign out
        </SignOutButton>
      </div>
    </nav>
  );
}
