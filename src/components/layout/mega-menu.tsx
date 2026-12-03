"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { motion } from "framer-motion";
import type { NavMenu } from "@/types";

type MegaMenuProps = {
  menu: NavMenu;
  id: string;
  onNavigate: () => void;
};

export function MegaMenu({ menu, id, onNavigate }: MegaMenuProps) {
  const pathname = usePathname();
  const isActive = (href: string) => pathname === href;
  const allLink = menu.links.find((link) => link.href === menu.href) ?? {
    label: `All ${menu.label}`,
    href: menu.href,
  };
  const links = [allLink, ...menu.links.filter((link) => link.href !== menu.href)];

  return (
    <motion.div
      id={id}
      initial={{ opacity: 0, y: -4 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, y: -4 }}
      transition={{ duration: 0.16, ease: [0.22, 1, 0.36, 1] }}
      className="absolute left-0 top-full z-50 w-52 border border-line bg-white py-2 shadow-lg"
    >
      <ul className="max-h-[70vh] overflow-y-auto">
        {links.map((link) => (
          <li key={link.href}>
            <Link
              href={link.href}
              onClick={onNavigate}
              aria-current={isActive(link.href) ? "page" : undefined}
              className={`relative flex items-center py-1.5 pl-6 pr-3 text-[0.95rem] transition-colors before:absolute before:left-0 before:top-1/2 before:h-px before:w-4 before:-translate-y-1/2 before:bg-forest-dark before:content-[''] ${
                isActive(link.href)
                  ? "font-semibold text-ink"
                  : "text-ink hover:bg-brand-light"
              }`}
            >
              {link.label}
            </Link>
          </li>
        ))}
      </ul>
    </motion.div>
  );
}
