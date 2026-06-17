"use client";

import * as React from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  Globe2,
  Plug,
  Database,
  Tags,
  CheckCircle2,
  Play,
  Settings2,
  CalendarClock,
  ArrowRight,
  Clock,
  Radar,
  AlertTriangle,
  PauseCircle,
  Loader2,
  History,
} from "lucide-react";
import { PageHeader, SectionCard } from "@/components/shared/page-header";
import { KpiCard } from "@/components/shared/kpi-card";
import { BarSeries } from "@/components/shared/charts";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Progress } from "@/components/ui/progress";
import {
  Dialog,
  DialogHeader,
  DialogTitle,
  DialogBody,
  DialogFooter,
} from "@/components/ui/dialog";
import {
  operadores,
  scrapingMetrics,
  serieDiaria,
  runs,
  proximasEjecuciones,
  conexionBadge,
  runEstadoBadge,
  type ConexionEstado,
} from "@/lib/scraping";
import { formatNumber, formatCompact, relativeTime } from "@/lib/utils";

const serie = serieDiaria();
const proximas = proximasEjecuciones();
const ultimosRuns = runs.slice(0, 5);

const estadoIcon: Record<ConexionEstado, React.ElementType> = {
  Conectado: CheckCircle2,
  Error: AlertTriangle,
  Pausado: PauseCircle,
};

const RUN_PASOS = [
  "Autenticando en portales…",
  "Recorriendo catálogos de tarifas…",
  "Parseando registros…",
  "Detectando cambios de precio…",
  "Persistiendo en base de tarifas…",
];

export default function ScrapingDashboardPage() {
  const router = useRouter();
  const [runOpen, setRunOpen] = React.useState(false);
  const [progress, setProgress] = React.useState(0);
  const [paso, setPaso] = React.useState(0);
  const [done, setDone] = React.useState(false);

  React.useEffect(() => {
    if (!runOpen) return;
    setProgress(0);
    setPaso(0);
    setDone(false);
    const t = setInterval(() => {
      setProgress((p) => {
        const next = Math.min(100, p + 4);
        setPaso(Math.min(RUN_PASOS.length - 1, Math.floor((next / 100) * RUN_PASOS.length)));
        if (next >= 100) {
          clearInterval(t);
          setDone(true);
        }
        return next;
      });
    }, 120);
    return () => clearInterval(t);
  }, [runOpen]);

  return (
    <div>
      <PageHeader
        title="Dashboard Scraping"
        description="Monitoreo de scraping de tarifas de operadores turísticos · Senda · Ruta Tour · Semi Tour · Directo"
      >
        <Link href="/scraping/programacion">
          <Button variant="outline" size="sm">
            <Settings2 className="h-4 w-4" /> Configurar
          </Button>
        </Link>
        <Button size="sm" variant="gradient" onClick={() => setRunOpen(true)}>
          <Play className="h-4 w-4" /> Ejecutar ahora
        </Button>
      </PageHeader>

      {/* KPIs */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-5">
        <KpiCard
          label="Última ejecución"
          value={`hace ${scrapingMetrics.ultimaEjecucionMin} min`}
          icon={Clock}
          tone="indigo"
          hint="Senda · Diario"
        />
        <KpiCard
          label="Operadores conectados"
          value={`${scrapingMetrics.conectados}/${scrapingMetrics.totalOperadores}`}
          icon={Plug}
          tone="sky"
          hint="1 con error"
        />
        <KpiCard
          label="Registros hoy"
          value={formatNumber(scrapingMetrics.registrosHoy)}
          delta={9.3}
          icon={Database}
          tone="violet"
          hint="tarifas obtenidas"
        />
        <KpiCard
          label="Tarifas actualizadas"
          value={formatNumber(scrapingMetrics.tarifasActualizadas)}
          delta={14.1}
          icon={Tags}
          tone="amber"
          hint="cambios de precio"
        />
        <KpiCard
          label="Tasa de éxito"
          value={`${scrapingMetrics.tasaExito}%`}
          delta={1.8}
          icon={CheckCircle2}
          tone="emerald"
          hint="promedio operadores"
        />
      </div>

      {/* Estado operadores + próxima ejecución */}
      <div className="mt-6 grid grid-cols-1 gap-6 lg:grid-cols-3">
        <SectionCard
          title="Estado de operadores"
          description="Conexión, último sync y salud de cada fuente"
          className="lg:col-span-2"
          action={
            <Link href="/scraping/operadores">
              <Button variant="ghost" size="sm">
                Gestionar <ArrowRight className="h-3.5 w-3.5" />
              </Button>
            </Link>
          }
          bodyClassName="space-y-3"
        >
          {operadores.map((op) => {
            const Icon = estadoIcon[op.estado];
            return (
              <div
                key={op.id}
                className="flex flex-col gap-3 rounded-lg border border-border bg-background/40 p-4 sm:flex-row sm:items-center"
              >
                <div className="flex min-w-0 flex-1 items-center gap-3">
                  <div
                    className={`flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-gradient-to-br ${op.color} text-lg font-bold text-white`}
                  >
                    {op.nombre[0]}
                  </div>
                  <div className="min-w-0">
                    <div className="flex items-center gap-2">
                      <p className="truncate font-medium">{op.nombre}</p>
                      <Badge variant={conexionBadge[op.estado] as any} className="gap-1">
                        <Icon className="h-3 w-3" /> {op.estado}
                      </Badge>
                    </div>
                    <p className="truncate text-xs text-muted-foreground">
                      {op.estado === "Error"
                        ? "Falla de autenticación · revisar credenciales"
                        : `Último sync hace ${
                            op.ultimoScrapeMin < 60
                              ? `${op.ultimoScrapeMin} min`
                              : `${Math.round(op.ultimoScrapeMin / 60)} h`
                          } · ${formatNumber(op.registrosHoy)} hoy`}
                    </p>
                  </div>
                </div>
                <div className="flex items-center gap-6 sm:w-64">
                  <div className="hidden text-right sm:block">
                    <p className="text-sm font-semibold tabular-nums">{formatCompact(op.totalRegistros)}</p>
                    <p className="text-[11px] text-muted-foreground">registros</p>
                  </div>
                  <div className="min-w-0 flex-1">
                    <div className="mb-1 flex items-center justify-between text-xs">
                      <span className="text-muted-foreground">Salud</span>
                      <span className="font-medium tabular-nums">{op.successRate}%</span>
                    </div>
                    <Progress
                      value={op.successRate}
                      indicatorClassName={
                        op.successRate >= 95
                          ? "bg-emerald-500"
                          : op.successRate >= 85
                            ? "bg-amber-500"
                            : "bg-rose-500"
                      }
                    />
                  </div>
                </div>
              </div>
            );
          })}
        </SectionCard>

        <SectionCard
          title="Próxima ejecución programada"
          description="Calendario de scraping automático"
          action={
            <Badge variant="info" className="gap-1">
              <CalendarClock className="h-3 w-3" /> Activo
            </Badge>
          }
          bodyClassName="space-y-3"
        >
          {proximas.map((p, i) => (
            <div
              key={p.operadorId}
              className="flex items-center gap-3 rounded-lg border border-border p-3"
            >
              <div
                className={`flex h-9 w-9 items-center justify-center rounded-lg ${
                  i === 0 ? "bg-indigo-500/12 text-indigo-500" : "bg-muted text-muted-foreground"
                }`}
              >
                <Radar className="h-4 w-4" />
              </div>
              <div className="min-w-0 flex-1">
                <p className="truncate text-sm font-medium">{p.operador}</p>
                <p className="text-xs text-muted-foreground">
                  {p.cuando} · {p.hora} · {p.frecuencia}
                </p>
              </div>
              {i === 0 && (
                <Badge variant="purple" className="shrink-0">
                  Próxima
                </Badge>
              )}
            </div>
          ))}
          <Link href="/scraping/programacion" className="block">
            <Button variant="outline" size="sm" className="w-full">
              <Settings2 className="h-4 w-4" /> Editar programación
            </Button>
          </Link>
        </SectionCard>
      </div>

      {/* Serie diaria + ejecuciones recientes */}
      <div className="mt-6 grid grid-cols-1 gap-6 lg:grid-cols-3">
        <SectionCard
          title="Registros scrapeados por día"
          description="Volumen total de tarifas obtenidas · últimos 14 días"
          className="lg:col-span-2"
          action={
            <div className="flex gap-3 text-xs">
              <span className="flex items-center gap-1.5">
                <span className="h-2 w-2 rounded-full bg-chart-1" /> Registros
              </span>
            </div>
          }
        >
          <BarSeries
            data={serie}
            xKey="mes"
            bars={[{ key: "registros", name: "Registros", color: "var(--chart-1)" }]}
            formatter={(v) => formatNumber(v)}
          />
        </SectionCard>

        <SectionCard
          title="Ejecuciones recientes"
          description="Últimos runs del motor de scraping"
          action={
            <Link href="/scraping/historial">
              <Button variant="ghost" size="sm">
                Historial <ArrowRight className="h-3.5 w-3.5" />
              </Button>
            </Link>
          }
          bodyClassName="space-y-2"
        >
          {ultimosRuns.map((r) => (
            <Link
              key={r.id}
              href="/scraping/historial"
              className="flex items-center gap-3 rounded-lg border border-border p-3 transition-colors hover:bg-accent"
            >
              <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-muted">
                <History className="h-4 w-4 text-muted-foreground" />
              </div>
              <div className="min-w-0 flex-1">
                <p className="truncate text-sm font-medium">{r.operador}</p>
                <p className="text-xs text-muted-foreground">
                  {relativeTime(r.fecha)} · {r.trigger}
                </p>
              </div>
              <div className="text-right">
                <Badge variant={runEstadoBadge[r.estado] as any}>{r.estado}</Badge>
                <p className="mt-1 text-[11px] text-muted-foreground tabular-nums">
                  {formatNumber(r.registros)} reg.
                </p>
              </div>
            </Link>
          ))}
        </SectionCard>
      </div>

      {/* Dialog: Ejecutar ahora */}
      <Dialog open={runOpen} onClose={() => setRunOpen(false)} size="md">
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2">
            <Globe2 className="h-5 w-5 text-indigo-500" /> Ejecución manual de scraping
          </DialogTitle>
        </DialogHeader>
        <DialogBody className="space-y-4">
          <p className="text-sm text-muted-foreground">
            Ejecutando scraping de los {scrapingMetrics.totalOperadores} operadores configurados. No
            cierres esta ventana hasta finalizar.
          </p>
          <div>
            <div className="mb-1.5 flex items-center justify-between text-sm">
              <span className="flex items-center gap-2 font-medium">
                {done ? (
                  <CheckCircle2 className="h-4 w-4 text-emerald-500" />
                ) : (
                  <Loader2 className="h-4 w-4 animate-spin text-indigo-500" />
                )}
                {done ? "Scraping completado" : RUN_PASOS[paso]}
              </span>
              <span className="tabular-nums text-muted-foreground">{progress}%</span>
            </div>
            <Progress
              value={progress}
              indicatorClassName={done ? "bg-emerald-500" : "bg-indigo-500"}
            />
          </div>
          <div className="grid grid-cols-2 gap-2 rounded-lg border border-border bg-background/40 p-3 text-sm">
            <div className="flex items-center justify-between">
              <span className="text-muted-foreground">Registros</span>
              <span className="font-medium tabular-nums">
                {done ? formatNumber(scrapingMetrics.registrosHoy) : "…"}
              </span>
            </div>
            <div className="flex items-center justify-between">
              <span className="text-muted-foreground">Operadores</span>
              <span className="font-medium tabular-nums">
                {done ? `${scrapingMetrics.conectados}/${scrapingMetrics.totalOperadores}` : "…"}
              </span>
            </div>
          </div>
        </DialogBody>
        <DialogFooter>
          <Button variant="outline" onClick={() => setRunOpen(false)}>
            {done ? "Cerrar" : "Cancelar"}
          </Button>
          <Button
            variant="gradient"
            disabled={!done}
            onClick={() => {
              setRunOpen(false);
              router.push("/scraping/historial");
            }}
          >
            <History className="h-4 w-4" /> Ver en historial
          </Button>
        </DialogFooter>
      </Dialog>
    </div>
  );
}
