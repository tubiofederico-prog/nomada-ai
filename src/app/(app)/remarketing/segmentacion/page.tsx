"use client";

import * as React from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import {
  ArrowLeft,
  Filter,
  Save,
  Users,
  Flame,
  Clock,
  DollarSign,
  Gift,
  Bot,
  ArrowRight,
  Bookmark,
} from "lucide-react";
import { PageHeader, SectionCard } from "@/components/shared/page-header";
import { DataTable, type Column } from "@/components/shared/data-table";
import { StatusBadge, ChannelBadge } from "@/components/shared/status-badge";
import { DonutChart, BarSeries } from "@/components/shared/charts";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select } from "@/components/ui/select";
import { Switch } from "@/components/ui/switch";
import { Badge } from "@/components/ui/badge";
import { Dialog, DialogHeader, DialogTitle, DialogBody, DialogFooter } from "@/components/ui/dialog";
import {
  leads,
  LEAD_STATUSES,
  CHANNELS,
  channelColor,
  topDestinos,
  type Lead,
} from "@/lib/data";
import { formatNumber, formatCurrency } from "@/lib/utils";

const destinosTop = topDestinos(15);

const SEGMENTOS_GUARDADOS = [
  { nombre: "Leads calientes", icon: Flame, tone: "rose", desc: "Score ≥ 70 y estado activo", count: 312 },
  { nombre: "Inactivos 90d", icon: Clock, tone: "amber", desc: "Sin contacto hace 90 días", count: 528 },
  { nombre: "Alto presupuesto", icon: DollarSign, tone: "emerald", desc: "Presupuesto ≥ USD 8.000", count: 196 },
  { nombre: "Cumpleaños del mes", icon: Gift, tone: "violet", desc: "Festejan este mes", count: 87 },
  { nombre: "Atendidos por IA", icon: Bot, tone: "indigo", desc: "Gestionados por Nora IA", count: 1428 },
];

const TONE_CLASS: Record<string, string> = {
  rose: "bg-rose-500/12 text-rose-600 dark:text-rose-400",
  amber: "bg-amber-500/12 text-amber-600 dark:text-amber-400",
  emerald: "bg-emerald-500/12 text-emerald-600 dark:text-emerald-400",
  violet: "bg-violet-500/12 text-violet-600 dark:text-violet-400",
  indigo: "bg-indigo-500/12 text-indigo-600 dark:text-indigo-400",
};

export default function SegmentacionPage() {
  const router = useRouter();
  const [estado, setEstado] = React.useState("Todos");
  const [canal, setCanal] = React.useState("Todos");
  const [destino, setDestino] = React.useState("Todos");
  const [presupMin, setPresupMin] = React.useState(0);
  const [presupMax, setPresupMax] = React.useState(12000);
  const [scoreMin, setScoreMin] = React.useState(0);
  const [soloIA, setSoloIA] = React.useState(false);
  const [dialogOpen, setDialogOpen] = React.useState(false);
  const [segName, setSegName] = React.useState("");

  const matched = React.useMemo(
    () =>
      leads.filter((l) => {
        if (estado !== "Todos" && l.estado !== estado) return false;
        if (canal !== "Todos" && l.canal !== canal) return false;
        if (destino !== "Todos" && l.destino !== destino) return false;
        if (l.presupuesto < presupMin || l.presupuesto > presupMax) return false;
        if (l.score < scoreMin) return false;
        if (soloIA && !l.atendidoPorIA) return false;
        return true;
      }),
    [estado, canal, destino, presupMin, presupMax, scoreMin, soloIA],
  );

  const porCanal = CHANNELS.map((c) => ({
    name: c,
    value: matched.filter((l) => l.canal === c).length,
    color: channelColor[c],
  })).filter((d) => d.value > 0);

  const porEstado = LEAD_STATUSES.map((s) => ({
    estado: s,
    cantidad: matched.filter((l) => l.estado === s).length,
  }));

  const columns: Column<Lead>[] = [
    {
      key: "nombre",
      header: "Lead",
      render: (l) => (
        <div className="min-w-0">
          <p className="truncate font-medium">{l.nombre}</p>
          <p className="truncate text-xs text-muted-foreground">{l.email}</p>
        </div>
      ),
    },
    { key: "destino", header: "Destino", render: (l) => <span className="text-sm">{l.destino}</span> },
    {
      key: "presupuesto",
      header: "Presupuesto",
      className: "text-right",
      render: (l) => <span className="tabular-nums">{formatCurrency(l.presupuesto)}</span>,
    },
    { key: "estado", header: "Estado", render: (l) => <StatusBadge status={l.estado} /> },
    { key: "canal", header: "Canal", render: (l) => <ChannelBadge channel={l.canal} /> },
    {
      key: "score",
      header: "Score",
      className: "text-right",
      render: (l) => (
        <Badge variant={l.score >= 70 ? "success" : l.score >= 40 ? "warning" : "slate"}>{l.score}</Badge>
      ),
    },
  ];

  return (
    <div>
      <PageHeader title="Segmentación" description="Construí audiencias dinámicas filtrando tu base de leads">
        <Link href="/remarketing">
          <Button variant="outline" size="sm">
            <ArrowLeft className="h-4 w-4" /> Volver
          </Button>
        </Link>
        <Button variant="gradient" size="sm" onClick={() => setDialogOpen(true)}>
          <Save className="h-4 w-4" /> Guardar segmento
        </Button>
      </PageHeader>

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-3">
        {/* Panel de filtros */}
        <SectionCard title="Constructor de segmento" description="Combiná condiciones">
          <div className="space-y-4">
            <div>
              <Label className="mb-1.5 block">Estado</Label>
              <Select value={estado} onChange={(e) => setEstado(e.target.value)}>
                <option value="Todos">Todos los estados</option>
                {LEAD_STATUSES.map((s) => (
                  <option key={s} value={s}>{s}</option>
                ))}
              </Select>
            </div>
            <div>
              <Label className="mb-1.5 block">Canal</Label>
              <Select value={canal} onChange={(e) => setCanal(e.target.value)}>
                <option value="Todos">Todos los canales</option>
                {CHANNELS.map((c) => (
                  <option key={c} value={c}>{c}</option>
                ))}
              </Select>
            </div>
            <div>
              <Label className="mb-1.5 block">Destino</Label>
              <Select value={destino} onChange={(e) => setDestino(e.target.value)}>
                <option value="Todos">Todos los destinos</option>
                {destinosTop.map((d) => (
                  <option key={d.id} value={d.nombre}>{d.nombre}</option>
                ))}
              </Select>
            </div>
            <div className="grid grid-cols-2 gap-3">
              <div>
                <Label className="mb-1.5 block">Presup. mín</Label>
                <Input type="number" value={presupMin} onChange={(e) => setPresupMin(Number(e.target.value))} />
              </div>
              <div>
                <Label className="mb-1.5 block">Presup. máx</Label>
                <Input type="number" value={presupMax} onChange={(e) => setPresupMax(Number(e.target.value))} />
              </div>
            </div>
            <div>
              <Label className="mb-1.5 block">Score mínimo: {scoreMin}</Label>
              <input
                type="range"
                min={0}
                max={98}
                value={scoreMin}
                onChange={(e) => setScoreMin(Number(e.target.value))}
                className="w-full accent-[var(--primary)]"
              />
            </div>
            <div className="flex items-center justify-between rounded-lg border border-border p-3">
              <div className="flex items-center gap-2">
                <Bot className="h-4 w-4 text-muted-foreground" />
                <span className="text-sm">Solo atendidos por IA</span>
              </div>
              <Switch checked={soloIA} onCheckedChange={setSoloIA} />
            </div>
            <button
              onClick={() => {
                setEstado("Todos");
                setCanal("Todos");
                setDestino("Todos");
                setPresupMin(0);
                setPresupMax(12000);
                setScoreMin(0);
                setSoloIA(false);
              }}
              className="text-xs font-medium text-primary hover:underline"
            >
              Limpiar condiciones
            </button>
          </div>
        </SectionCard>

        {/* Resultados */}
        <div className="space-y-6 lg:col-span-2">
          <div className="flex items-center gap-4 rounded-xl border border-primary/30 bg-primary/5 p-5">
            <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-primary/15 text-primary">
              <Filter className="h-6 w-6" />
            </div>
            <div>
              <p className="text-sm text-muted-foreground">Leads que coinciden</p>
              <p className="text-3xl font-bold tabular-nums text-primary">{formatNumber(matched.length)}</p>
            </div>
            <Button
              variant="gradient"
              size="sm"
              className="ml-auto"
              onClick={() => router.push("/remarketing/nueva")}
            >
              Usar en campaña <ArrowRight className="h-4 w-4" />
            </Button>
          </div>

          <div className="grid grid-cols-1 gap-6 sm:grid-cols-2">
            <SectionCard title="Distribución por canal">
              {porCanal.length ? (
                <DonutChart data={porCanal} formatter={(v) => `${formatNumber(v)} leads`} />
              ) : (
                <p className="py-10 text-center text-sm text-muted-foreground">Sin coincidencias</p>
              )}
            </SectionCard>
            <SectionCard title="Distribución por estado">
              <BarSeries
                data={porEstado}
                xKey="estado"
                layout="vertical"
                height={260}
                bars={[{ key: "cantidad", name: "Leads", color: "var(--chart-2)" }]}
                formatter={(v) => formatNumber(v)}
              />
            </SectionCard>
          </div>

          <SectionCard title="Muestra de leads" description={`${formatNumber(matched.length)} coincidencias`}>
            <DataTable
              columns={columns}
              data={matched}
              pageSize={8}
              onRowClick={(l) => router.push(`/leads/${l.id}`)}
              emptyMessage="Ningún lead coincide con estas condiciones"
            />
          </SectionCard>
        </div>
      </div>

      {/* Segmentos guardados */}
      <div className="mt-8">
        <h2 className="mb-3 flex items-center gap-2 text-lg font-semibold">
          <Bookmark className="h-5 w-5 text-primary" /> Segmentos guardados
        </h2>
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-3">
          {SEGMENTOS_GUARDADOS.map((s) => {
            const Icon = s.icon;
            return (
              <div key={s.nombre} className="rounded-xl border border-border bg-card p-5 shadow-sm transition-shadow hover:shadow-md">
                <div className="flex items-start gap-3">
                  <div className={`flex h-11 w-11 items-center justify-center rounded-xl ${TONE_CLASS[s.tone]}`}>
                    <Icon className="h-5 w-5" />
                  </div>
                  <div className="min-w-0 flex-1">
                    <p className="font-medium">{s.nombre}</p>
                    <p className="text-xs text-muted-foreground">{s.desc}</p>
                  </div>
                </div>
                <div className="mt-4 flex items-center justify-between">
                  <span className="flex items-center gap-1.5 text-sm text-muted-foreground">
                    <Users className="h-4 w-4" /> {formatNumber(s.count)} leads
                  </span>
                  <Link href="/remarketing/nueva">
                    <Button variant="outline" size="sm">
                      Usar en campaña <ArrowRight className="h-3.5 w-3.5" />
                    </Button>
                  </Link>
                </div>
              </div>
            );
          })}
        </div>
      </div>

      <Dialog open={dialogOpen} onClose={() => setDialogOpen(false)}>
        <DialogHeader>
          <DialogTitle>Guardar segmento</DialogTitle>
        </DialogHeader>
        <DialogBody>
          <p className="mb-3 text-sm text-muted-foreground">
            Vas a guardar un segmento con <span className="font-semibold text-foreground">{formatNumber(matched.length)}</span> leads que coinciden con las condiciones actuales.
          </p>
          <Label className="mb-1.5 block">Nombre del segmento</Label>
          <Input
            placeholder="Ej: Caribe alto presupuesto"
            value={segName}
            onChange={(e) => setSegName(e.target.value)}
          />
        </DialogBody>
        <DialogFooter>
          <Button variant="outline" onClick={() => setDialogOpen(false)}>Cancelar</Button>
          <Button variant="gradient" onClick={() => setDialogOpen(false)}>
            <Save className="h-4 w-4" /> Guardar
          </Button>
        </DialogFooter>
      </Dialog>
    </div>
  );
}
