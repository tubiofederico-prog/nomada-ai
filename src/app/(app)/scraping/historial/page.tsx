"use client";

import * as React from "react";
import {
  History,
  CheckCircle2,
  XCircle,
  Database,
  Eye,
  Download,
  Terminal,
  Clock,
  Hash,
  Sparkles,
  AlertTriangle,
  Info,
  AlertCircle,
} from "lucide-react";
import { PageHeader } from "@/components/shared/page-header";
import { KpiCard } from "@/components/shared/kpi-card";
import { DataTable, type Column } from "@/components/shared/data-table";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Select } from "@/components/ui/select";
import {
  Dialog,
  DialogHeader,
  DialogTitle,
  DialogBody,
  DialogFooter,
} from "@/components/ui/dialog";
import {
  runs,
  operadores,
  scrapingMetrics,
  runEstadoBadge,
  type Run,
  type RunEstado,
} from "@/lib/scraping";
import { formatNumber, formatCompact, formatDate } from "@/lib/utils";

const ESTADOS: RunEstado[] = ["Exitoso", "Parcial", "Fallido"];

const logIcon = {
  info: Info,
  warn: AlertTriangle,
  error: AlertCircle,
} as const;
const logColor = {
  info: "text-sky-500",
  warn: "text-amber-500",
  error: "text-rose-500",
} as const;

function fmtDuracion(seg: number) {
  if (seg < 60) return `${seg} s`;
  return `${Math.floor(seg / 60)}m ${seg % 60}s`;
}

export default function HistorialPage() {
  const [operador, setOperador] = React.useState("Todos");
  const [estado, setEstado] = React.useState("Todos");
  const [trigger, setTrigger] = React.useState("Todos");
  const [detalle, setDetalle] = React.useState<Run | null>(null);

  const filtered = React.useMemo(
    () =>
      runs.filter((r) => {
        if (operador !== "Todos" && r.operadorId !== operador) return false;
        if (estado !== "Todos" && r.estado !== estado) return false;
        if (trigger !== "Todos" && r.trigger !== trigger) return false;
        return true;
      }),
    [operador, estado, trigger],
  );

  const columns: Column<Run>[] = [
    {
      key: "id",
      header: "ID",
      sortable: true,
      accessor: (r) => r.id,
      render: (r) => <span className="font-mono text-xs text-muted-foreground">{r.id}</span>,
    },
    {
      key: "operador",
      header: "Operador",
      sortable: true,
      accessor: (r) => r.operador,
      render: (r) => <span className="font-medium">{r.operador}</span>,
    },
    {
      key: "fecha",
      header: "Fecha / hora",
      sortable: true,
      accessor: (r) => r.fecha,
      render: (r) => (
        <span className="text-sm text-muted-foreground">{formatDate(r.fecha, true)}</span>
      ),
    },
    {
      key: "duracion",
      header: "Duración",
      sortable: true,
      accessor: (r) => r.duracionSeg,
      render: (r) => <span className="text-sm tabular-nums">{fmtDuracion(r.duracionSeg)}</span>,
    },
    {
      key: "registros",
      header: "Registros",
      sortable: true,
      accessor: (r) => r.registros,
      className: "text-right",
      render: (r) => <span className="font-medium tabular-nums">{formatNumber(r.registros)}</span>,
    },
    {
      key: "nuevos",
      header: "Nuevos",
      sortable: true,
      accessor: (r) => r.nuevos,
      className: "text-right",
      render: (r) => (
        <span className="tabular-nums text-emerald-600 dark:text-emerald-400">
          +{formatNumber(r.nuevos)}
        </span>
      ),
    },
    {
      key: "estado",
      header: "Estado",
      sortable: true,
      accessor: (r) => r.estado,
      render: (r) => <Badge variant={runEstadoBadge[r.estado] as any}>{r.estado}</Badge>,
    },
    {
      key: "trigger",
      header: "Trigger",
      render: (r) => (
        <Badge variant={r.trigger === "Programado" ? "info" : "slate"}>{r.trigger}</Badge>
      ),
    },
    {
      key: "actions",
      header: "",
      className: "w-28 text-right",
      render: (r) => (
        <Button
          variant="ghost"
          size="sm"
          onClick={(e) => {
            e.stopPropagation();
            setDetalle(r);
          }}
        >
          <Eye className="h-4 w-4" /> Detalle
        </Button>
      ),
    },
  ];

  return (
    <div>
      <PageHeader
        title="Historial de scraping"
        description="Registro completo de ejecuciones del motor de scraping de tarifas"
      >
        <Button variant="outline" size="sm">
          <Download className="h-4 w-4" /> Exportar CSV
        </Button>
      </PageHeader>

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <KpiCard
          label="Ejecuciones totales"
          value={formatNumber(scrapingMetrics.ejecucionesTotales)}
          icon={History}
          tone="indigo"
          hint="histórico"
        />
        <KpiCard
          label="Exitosas"
          value={formatNumber(scrapingMetrics.exitosas)}
          delta={4.2}
          icon={CheckCircle2}
          tone="emerald"
          hint={`${Math.round((scrapingMetrics.exitosas / scrapingMetrics.ejecucionesTotales) * 100)}% del total`}
        />
        <KpiCard
          label="Fallidas"
          value={formatNumber(scrapingMetrics.fallidas)}
          delta={-2.1}
          icon={XCircle}
          tone="rose"
          hint={`${scrapingMetrics.parciales} parciales`}
        />
        <KpiCard
          label="Registros totales"
          value={formatCompact(scrapingMetrics.registrosTotales)}
          delta={11.5}
          icon={Database}
          tone="violet"
          hint="acumulado"
        />
      </div>

      {/* Filtros */}
      <div className="mt-6 rounded-xl border border-border bg-card p-4 shadow-sm">
        <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
          <Select value={operador} onChange={(e) => setOperador(e.target.value)}>
            <option value="Todos">Todos los operadores</option>
            {operadores.map((o) => (
              <option key={o.id} value={o.id}>
                {o.nombre}
              </option>
            ))}
          </Select>
          <Select value={estado} onChange={(e) => setEstado(e.target.value)}>
            <option value="Todos">Todos los estados</option>
            {ESTADOS.map((s) => (
              <option key={s} value={s}>
                {s}
              </option>
            ))}
          </Select>
          <Select value={trigger} onChange={(e) => setTrigger(e.target.value)}>
            <option value="Todos">Todos los triggers</option>
            <option value="Programado">Programado</option>
            <option value="Manual">Manual</option>
          </Select>
        </div>
        <div className="mt-3 flex items-center justify-between text-xs text-muted-foreground">
          <span>
            Mostrando{" "}
            <span className="font-semibold text-foreground">{filtered.length}</span> de {runs.length}{" "}
            ejecuciones
          </span>
          <button
            onClick={() => {
              setOperador("Todos");
              setEstado("Todos");
              setTrigger("Todos");
            }}
            className="font-medium text-primary hover:underline"
          >
            Limpiar filtros
          </button>
        </div>
      </div>

      <div className="mt-4">
        <DataTable
          columns={columns}
          data={filtered}
          pageSize={12}
          onRowClick={(r) => setDetalle(r)}
          emptyMessage="No hay ejecuciones con esos filtros"
        />
      </div>

      {/* Detalle de ejecución */}
      <Dialog open={!!detalle} onClose={() => setDetalle(null)} size="lg">
        {detalle && (
          <>
            <DialogHeader>
              <DialogTitle className="flex items-center gap-2">
                <Terminal className="h-5 w-5 text-indigo-500" /> {detalle.operador} ·{" "}
                <span className="font-mono text-sm text-muted-foreground">{detalle.id}</span>
                <Badge variant={runEstadoBadge[detalle.estado] as any} className="ml-1">
                  {detalle.estado}
                </Badge>
              </DialogTitle>
            </DialogHeader>
            <DialogBody className="space-y-4">
              <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
                <DetalleStat icon={Clock} label="Duración" value={fmtDuracion(detalle.duracionSeg)} />
                <DetalleStat
                  icon={Database}
                  label="Registros"
                  value={formatNumber(detalle.registros)}
                />
                <DetalleStat icon={Sparkles} label="Nuevos" value={`+${formatNumber(detalle.nuevos)}`} />
                <DetalleStat icon={Hash} label="Trigger" value={detalle.trigger} />
              </div>

              <div>
                <p className="mb-2 flex items-center gap-2 text-sm font-medium">
                  <Terminal className="h-4 w-4 text-muted-foreground" /> Log de ejecución
                </p>
                <div className="max-h-72 space-y-1.5 overflow-y-auto rounded-lg border border-border bg-background/60 p-3 font-mono text-xs">
                  {detalle.log.map((l, i) => {
                    const LIcon = logIcon[l.nivel];
                    return (
                      <div key={i} className="flex items-start gap-2">
                        <span className="shrink-0 text-muted-foreground/70">{l.hora}</span>
                        <LIcon className={`mt-0.5 h-3 w-3 shrink-0 ${logColor[l.nivel]}`} />
                        <span
                          className={
                            l.nivel === "error"
                              ? "text-rose-500"
                              : l.nivel === "warn"
                                ? "text-amber-600 dark:text-amber-400"
                                : "text-foreground/80"
                          }
                        >
                          {l.texto}
                        </span>
                      </div>
                    );
                  })}
                </div>
              </div>
              <p className="text-xs text-muted-foreground">
                Ejecutado el {formatDate(detalle.fecha, true)}
              </p>
            </DialogBody>
            <DialogFooter>
              <Button variant="outline" onClick={() => setDetalle(null)}>
                Cerrar
              </Button>
              <Button variant="gradient">
                <Download className="h-4 w-4" /> Descargar log
              </Button>
            </DialogFooter>
          </>
        )}
      </Dialog>
    </div>
  );
}

function DetalleStat({
  icon: Icon,
  label,
  value,
}: {
  icon: React.ElementType;
  label: string;
  value: React.ReactNode;
}) {
  return (
    <div className="rounded-lg border border-border bg-background/40 p-3">
      <p className="flex items-center gap-1 text-[11px] text-muted-foreground">
        <Icon className="h-3 w-3" /> {label}
      </p>
      <p className="mt-0.5 text-sm font-semibold tabular-nums">{value}</p>
    </div>
  );
}
