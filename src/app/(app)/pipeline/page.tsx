"use client";

import * as React from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { DollarSign, Layers, TrendingUp, Trophy, Sparkles, GripVertical } from "lucide-react";
import { PageHeader } from "@/components/shared/page-header";
import { KpiCard } from "@/components/shared/kpi-card";
import { ChannelBadge } from "@/components/shared/status-badge";
import { Avatar } from "@/components/ui/avatar";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { leads, LEAD_STATUSES, statusColor, type Lead, type LeadStatus } from "@/lib/data";
import { formatCurrency, formatCompact, cn } from "@/lib/utils";

const dotColor: Record<LeadStatus, string> = {
  Nuevo: "bg-sky-500",
  Interesado: "bg-violet-500",
  Contactado: "bg-slate-400",
  Calificado: "bg-amber-500",
  Derivado: "bg-slate-500",
  Seguimiento: "bg-amber-400",
  Remarketing: "bg-violet-400",
  Ganado: "bg-emerald-500",
  Perdido: "bg-rose-500",
};

// Seed: take ~80 leads and keep their estado for distribution.
const seed = leads.slice(0, 80);

export default function PipelinePage() {
  const router = useRouter();
  const [board, setBoard] = React.useState<Record<LeadStatus, Lead[]>>(() => {
    const init = Object.fromEntries(LEAD_STATUSES.map((s) => [s, [] as Lead[]])) as Record<LeadStatus, Lead[]>;
    for (const l of seed) init[l.estado].push(l);
    return init;
  });
  const [dragId, setDragId] = React.useState<string | null>(null);
  const [overCol, setOverCol] = React.useState<LeadStatus | null>(null);

  const onDrop = (target: LeadStatus) => {
    setOverCol(null);
    if (!dragId) return;
    setBoard((prev) => {
      let moved: Lead | undefined;
      const next = {} as Record<LeadStatus, Lead[]>;
      for (const s of LEAD_STATUSES) {
        next[s] = prev[s].filter((l) => {
          if (l.id === dragId) {
            moved = l;
            return false;
          }
          return true;
        });
      }
      if (moved) next[target] = [{ ...moved, estado: target }, ...next[target]];
      return next;
    });
    setDragId(null);
  };

  const totalValue = React.useMemo(
    () => Object.values(board).flat().reduce((a, l) => a + l.presupuesto, 0),
    [board],
  );
  const totalCount = React.useMemo(() => Object.values(board).flat().length, [board]);
  const ganados = board.Ganado.length;
  const ganadosValor = board.Ganado.reduce((a, l) => a + l.presupuesto, 0);

  return (
    <div>
      <PageHeader title="Pipeline comercial" description="Gestión visual del embudo de ventas · arrastrá las tarjetas entre etapas">
        <Link href="/leads">
          <Button variant="outline" size="sm">Ver listado</Button>
        </Link>
        <Link href="/leads/nuevo">
          <Button size="sm" variant="gradient">
            <Sparkles className="h-4 w-4" /> Nuevo lead
          </Button>
        </Link>
      </PageHeader>

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <KpiCard label="Valor total pipeline" value={formatCurrency(totalValue)} delta={9.4} icon={DollarSign} tone="violet" hint="oportunidades abiertas" />
        <KpiCard label="Leads en pipeline" value={totalCount} icon={Layers} tone="indigo" hint={`${LEAD_STATUSES.length} etapas`} />
        <KpiCard label="Negocios ganados" value={ganados} delta={18.7} icon={Trophy} tone="emerald" hint={formatCurrency(ganadosValor)} />
        <KpiCard label="Conversión etapa" value={`${totalCount ? Math.round((ganados / totalCount) * 100) : 0}%`} delta={3.1} icon={TrendingUp} tone="amber" hint="ganados / total" />
      </div>

      {/* Kanban */}
      <div className="mt-6 -mx-1 overflow-x-auto pb-4">
        <div className="flex gap-4 px-1">
          {LEAD_STATUSES.map((estado) => {
            const cards = board[estado];
            const colTotal = cards.reduce((a, l) => a + l.presupuesto, 0);
            return (
              <div
                key={estado}
                onDragOver={(e) => {
                  e.preventDefault();
                  setOverCol(estado);
                }}
                onDragLeave={() => setOverCol((c) => (c === estado ? null : c))}
                onDrop={() => onDrop(estado)}
                className={cn(
                  "flex w-[280px] shrink-0 flex-col rounded-xl border bg-muted/30 transition-colors",
                  overCol === estado ? "border-primary bg-primary/5" : "border-border",
                )}
              >
                <div className="sticky top-0 rounded-t-xl border-b border-border bg-card/80 px-3 py-2.5 backdrop-blur">
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-2">
                      <span className={cn("h-2.5 w-2.5 rounded-full", dotColor[estado])} />
                      <span className="text-sm font-semibold">{estado}</span>
                      <Badge variant={statusColor[estado] as never} className="px-1.5 py-0">{cards.length}</Badge>
                    </div>
                  </div>
                  <p className="mt-0.5 text-xs text-muted-foreground">{formatCompact(colTotal)} USD</p>
                </div>

                <div className="flex-1 space-y-2 overflow-y-auto p-2" style={{ minHeight: 160, maxHeight: "calc(100vh - 360px)" }}>
                  {cards.length === 0 && (
                    <div className="flex h-24 items-center justify-center rounded-lg border border-dashed border-border text-xs text-muted-foreground">
                      Soltá una tarjeta aquí
                    </div>
                  )}
                  {cards.map((l) => (
                    <div
                      key={l.id}
                      draggable
                      onDragStart={() => setDragId(l.id)}
                      onDragEnd={() => setDragId(null)}
                      onClick={() => router.push(`/leads/${l.id}`)}
                      className={cn(
                        "group cursor-pointer rounded-lg border border-border bg-card p-3 shadow-sm transition-all hover:shadow-md hover:border-primary/40",
                        dragId === l.id && "opacity-40",
                      )}
                    >
                      <div className="flex items-start justify-between gap-2">
                        <p className="text-sm font-medium leading-tight">{l.nombre}</p>
                        <GripVertical className="h-4 w-4 shrink-0 text-muted-foreground opacity-0 transition-opacity group-hover:opacity-100" />
                      </div>
                      <p className="mt-1 text-xs text-muted-foreground">{l.destino}</p>
                      <p className="mt-1.5 text-sm font-semibold">{formatCurrency(l.presupuesto)}</p>
                      <div className="mt-2 flex items-center justify-between">
                        <ChannelBadge channel={l.canal} />
                        <div className="flex items-center gap-1.5">
                          <span className="rounded-full bg-violet-500/10 px-1.5 py-0.5 text-[10px] font-semibold text-violet-600 dark:text-violet-400">
                            {l.score}
                          </span>
                          <Avatar name={l.vendedor} className="h-6 w-6 text-[10px]" />
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
}
