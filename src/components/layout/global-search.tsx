"use client";

import * as React from "react";
import { useRouter } from "next/navigation";
import { Search, CornerDownLeft, ArrowRight } from "lucide-react";
import { Dialog } from "@/components/ui/dialog";
import { allNavItems } from "@/lib/navigation";
import { leads, destinos, paquetes } from "@/lib/data";
import { cn } from "@/lib/utils";

interface Result {
  label: string;
  sub: string;
  href: string;
  group: string;
}

export function GlobalSearch({ open, onClose }: { open: boolean; onClose: () => void }) {
  const router = useRouter();
  const [q, setQ] = React.useState("");
  const inputRef = React.useRef<HTMLInputElement>(null);

  React.useEffect(() => {
    if (open) setTimeout(() => inputRef.current?.focus(), 50);
    else setQ("");
  }, [open]);

  const results = React.useMemo<Result[]>(() => {
    const term = q.trim().toLowerCase();
    const nav: Result[] = allNavItems
      .filter((n) => !term || n.label.toLowerCase().includes(term))
      .slice(0, 5)
      .map((n) => ({ label: n.label, sub: "Navegación", href: n.href, group: "Páginas" }));
    if (!term) return nav;
    const ld: Result[] = leads
      .filter((l) => l.nombre.toLowerCase().includes(term) || l.email.toLowerCase().includes(term))
      .slice(0, 4)
      .map((l) => ({ label: l.nombre, sub: `${l.destino} · ${l.estado}`, href: `/leads/${l.id}`, group: "Leads" }));
    const ds: Result[] = destinos
      .filter((d) => d.nombre.toLowerCase().includes(term))
      .slice(0, 3)
      .map((d) => ({ label: d.nombre, sub: `${d.pais} · ${d.consultas} consultas`, href: `/productos/destinos`, group: "Destinos" }));
    const pk: Result[] = paquetes
      .filter((p) => p.nombre.toLowerCase().includes(term))
      .slice(0, 3)
      .map((p) => ({ label: p.nombre, sub: `${p.operador} · ${p.estado}`, href: `/productos/paquetes/${p.id}`, group: "Paquetes" }));
    return [...nav, ...ld, ...ds, ...pk];
  }, [q]);

  const go = (href: string) => {
    router.push(href);
    onClose();
  };

  return (
    <Dialog open={open} onClose={onClose} size="lg" className="!p-0">
      <div className="flex items-center gap-3 border-b border-border px-4 py-3">
        <Search className="h-5 w-5 text-muted-foreground" />
        <input
          ref={inputRef}
          value={q}
          onChange={(e) => setQ(e.target.value)}
          onKeyDown={(e) => {
            if (e.key === "Enter" && results[0]) go(results[0].href);
          }}
          placeholder="Buscar leads, destinos, paquetes, páginas…"
          className="flex-1 bg-transparent text-sm outline-none placeholder:text-muted-foreground"
        />
        <kbd className="hidden rounded border border-border px-1.5 py-0.5 text-[10px] text-muted-foreground sm:block">
          ESC
        </kbd>
      </div>
      <div className="max-h-[400px] overflow-y-auto p-2">
        {results.length === 0 && (
          <p className="py-10 text-center text-sm text-muted-foreground">Sin resultados para “{q}”</p>
        )}
        {["Páginas", "Leads", "Destinos", "Paquetes"].map((group) => {
          const items = results.filter((r) => r.group === group);
          if (!items.length) return null;
          return (
            <div key={group} className="mb-1">
              <p className="px-2 py-1 text-[10px] font-semibold uppercase tracking-wider text-muted-foreground">
                {group}
              </p>
              {items.map((r, i) => (
                <button
                  key={r.href + i}
                  onClick={() => go(r.href)}
                  className={cn(
                    "group flex w-full items-center gap-3 rounded-lg px-2.5 py-2 text-left transition-colors hover:bg-accent",
                  )}
                >
                  <div className="flex h-8 w-8 items-center justify-center rounded-md bg-muted">
                    <ArrowRight className="h-4 w-4 text-muted-foreground group-hover:text-primary" />
                  </div>
                  <div className="min-w-0 flex-1">
                    <p className="truncate text-sm font-medium">{r.label}</p>
                    <p className="truncate text-xs text-muted-foreground">{r.sub}</p>
                  </div>
                  <CornerDownLeft className="h-3.5 w-3.5 text-muted-foreground opacity-0 group-hover:opacity-100" />
                </button>
              ))}
            </div>
          );
        })}
      </div>
    </Dialog>
  );
}
