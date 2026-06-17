"use client";

import * as React from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useTheme } from "next-themes";
import {
  Menu,
  PanelLeftClose,
  PanelLeft,
  Search,
  Sun,
  Moon,
  Bell,
  ChevronRight,
  Plus,
  LogOut,
  Settings,
  User,
  HelpCircle,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Avatar } from "@/components/ui/avatar";
import { Dropdown, DropdownItem, DropdownLabel, DropdownSeparator } from "@/components/ui/dropdown";
import { breadcrumbLabels } from "@/lib/navigation";
import { cn } from "@/lib/utils";

export function Header({
  collapsed,
  onToggleCollapse,
  onOpenMobile,
  onOpenSearch,
}: {
  collapsed: boolean;
  onToggleCollapse: () => void;
  onOpenMobile: () => void;
  onOpenSearch: () => void;
}) {
  const pathname = usePathname();
  const { theme, setTheme } = useTheme();
  const [mounted, setMounted] = React.useState(false);
  React.useEffect(() => setMounted(true), []);

  const segments = pathname.split("/").filter(Boolean);
  const crumbs = segments.map((seg, i) => ({
    label: breadcrumbLabels[seg] ?? decodeURIComponent(seg).replace(/-/g, " "),
    href: "/" + segments.slice(0, i + 1).join("/"),
  }));

  return (
    <header className="sticky top-0 z-30 flex h-16 shrink-0 items-center gap-3 border-b border-border bg-background/80 px-4 backdrop-blur-md">
      <button
        onClick={onOpenMobile}
        className="rounded-lg p-2 text-muted-foreground hover:bg-accent lg:hidden"
      >
        <Menu className="h-5 w-5" />
      </button>
      <button
        onClick={onToggleCollapse}
        className="hidden rounded-lg p-2 text-muted-foreground hover:bg-accent lg:block"
      >
        {collapsed ? <PanelLeft className="h-5 w-5" /> : <PanelLeftClose className="h-5 w-5" />}
      </button>

      {/* Breadcrumbs */}
      <nav className="hidden items-center gap-1.5 text-sm md:flex">
        <Link href="/dashboard" className="text-muted-foreground hover:text-foreground">
          Bestway
        </Link>
        {crumbs.map((c, i) => (
          <React.Fragment key={c.href}>
            <ChevronRight className="h-3.5 w-3.5 text-muted-foreground/50" />
            {i === crumbs.length - 1 ? (
              <span className="font-medium capitalize text-foreground">{c.label}</span>
            ) : (
              <Link href={c.href} className="capitalize text-muted-foreground hover:text-foreground">
                {c.label}
              </Link>
            )}
          </React.Fragment>
        ))}
      </nav>

      <div className="ml-auto flex items-center gap-2">
        {/* Search */}
        <button
          onClick={onOpenSearch}
          className="hidden items-center gap-2 rounded-lg border border-border bg-card px-3 py-1.5 text-sm text-muted-foreground transition-colors hover:bg-accent sm:flex"
        >
          <Search className="h-4 w-4" />
          <span>Buscar…</span>
          <kbd className="rounded border border-border bg-muted px-1.5 py-0.5 text-[10px]">⌘K</kbd>
        </button>
        <button
          onClick={onOpenSearch}
          className="rounded-lg p-2 text-muted-foreground hover:bg-accent sm:hidden"
        >
          <Search className="h-5 w-5" />
        </button>

        <Link href="/leads/nuevo" className="hidden sm:block">
          <Button size="sm" variant="gradient">
            <Plus className="h-4 w-4" /> Nuevo Lead
          </Button>
        </Link>

        {/* Theme toggle */}
        <button
          onClick={() => setTheme(theme === "dark" ? "light" : "dark")}
          className="rounded-lg p-2 text-muted-foreground hover:bg-accent"
          aria-label="Cambiar tema"
        >
          {mounted && theme === "dark" ? <Sun className="h-5 w-5" /> : <Moon className="h-5 w-5" />}
        </button>

        {/* Notifications */}
        <Dropdown
          trigger={
            <button className="relative rounded-lg p-2 text-muted-foreground hover:bg-accent">
              <Bell className="h-5 w-5" />
              <span className="absolute right-1.5 top-1.5 h-2 w-2 rounded-full bg-rose-500 ring-2 ring-background" />
            </button>
          }
          className="w-80"
        >
          <DropdownLabel>Notificaciones</DropdownLabel>
          <DropdownSeparator />
          {[
            { t: "Nuevo lead caliente", d: "Sofía González consultó por Cancún", c: "bg-emerald-500" },
            { t: "Venta cerrada 🎉", d: "Martín cerró USD 4.200 a Punta Cana", c: "bg-indigo-500" },
            { t: "IA derivó conversación", d: "Lead requiere atención humana", c: "bg-amber-500" },
            { t: "Scraping completado", d: "1.284 tarifas actualizadas (Senda)", c: "bg-sky-500" },
          ].map((n, i) => (
            <DropdownItem key={i} className="items-start py-2">
              <span className={cn("mt-1.5 h-2 w-2 shrink-0 rounded-full", n.c)} />
              <span className="flex flex-col">
                <span className="text-sm font-medium">{n.t}</span>
                <span className="text-xs text-muted-foreground">{n.d}</span>
              </span>
            </DropdownItem>
          ))}
          <DropdownSeparator />
          <Link href="/bandeja">
            <DropdownItem className="justify-center text-primary">Ver todo</DropdownItem>
          </Link>
        </Dropdown>

        {/* User menu */}
        <Dropdown
          trigger={
            <button className="flex items-center gap-2 rounded-lg p-1 pr-2 hover:bg-accent">
              <Avatar name="Federico Tubio" className="h-8 w-8" />
              <div className="hidden flex-col items-start leading-none lg:flex">
                <span className="text-sm font-medium">Federico Tubio</span>
                <span className="text-[11px] text-muted-foreground">Administrador</span>
              </div>
            </button>
          }
          className="w-56"
        >
          <div className="flex items-center gap-3 px-2 py-2">
            <Avatar name="Federico Tubio" />
            <div className="leading-tight">
              <p className="text-sm font-medium">Federico Tubio</p>
              <p className="text-xs text-muted-foreground">admin@bestway.com</p>
            </div>
          </div>
          <DropdownSeparator />
          <Link href="/configuracion"><DropdownItem><User /> Mi perfil</DropdownItem></Link>
          <Link href="/configuracion"><DropdownItem><Settings /> Configuración</DropdownItem></Link>
          <DropdownItem><HelpCircle /> Ayuda y soporte</DropdownItem>
          <DropdownSeparator />
          <DropdownItem className="text-rose-500 hover:text-rose-500"><LogOut /> Cerrar sesión</DropdownItem>
        </Dropdown>
      </div>
    </header>
  );
}
