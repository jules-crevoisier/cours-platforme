"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { Icon } from "@/components/ui/icon";
import { cx } from "@/components/ui/cx";
import { isActive, type NavItem } from "./nav";

/** Rail d'icônes avec libellé sous l'icône (≥ 1024 px) : l'entrée active est en indigo clair */
export function Rail({ items }: { items: NavItem[] }) {
  const pathname = usePathname();
  return (
    <nav aria-label="Navigation principale" className="flex flex-col items-stretch gap-1 px-2">
      {items.map((item) => {
        const active = isActive(pathname, item.href, item.exclude);
        return (
          <Link
            key={item.href}
            href={item.href}
            aria-current={active ? "page" : undefined}
            className={cx(
              "flex min-h-14 flex-col items-center justify-center gap-1 rounded-lg px-0 py-2 font-mono text-[0.5625rem] leading-none uppercase transition-colors",
              active ? "bg-hi font-bold text-hi-ink" : "text-rail-ink/75 hover:bg-white/10 hover:text-rail-ink",
            )}
          >
            <Icon name={item.icon} size={22} />
            <span className="max-w-full truncate">{item.label}</span>
          </Link>
        );
      })}
    </nav>
  );
}
