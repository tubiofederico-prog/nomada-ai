"use client";

import Link from "next/link";
import {
  Sparkles,
  TrendingUp,
  DollarSign,
  Target,
  Users,
  ArrowRight,
  Lightbulb,
  MessageSquareText,
  Trophy,
  Activity,
} from "lucide-react";
import { PageHeader, SectionCard } from "@/components/shared/page-header";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Avatar } from "@/components/ui/avatar";
import { AreaTrend, DonutChart, RadialGauge } from "@/components/shared/charts";
import {
  metrics,
  serieMensual,
  destinos,
  vendedores,
  funnelData,
} from "@/lib/data";
import { formatCompact, formatCurrency, cn } from "@/lib/utils";

const serie = serieMensual();
const ranking = [...vendedores].sort((a, b) => b.ingresosMes - a.ingresosMes);
const funnel = funnelData();

// Market share por región
const regionMap = new Map<string, number>();
for (const d of destinos) {
  regionMap.set(d.region, (regionMap.get(d.region) ?? 0) + d.consultas);
}
const REGION_COLORS = ["var(--chart-1)", "var(--chart-2)", "var(--chart-3)", "var(--chart-4)", "var(--chart-5)", "#f59e0b"];
const regiones = [...regionMap.entries()]
  .map(([name, value], i) => ({ name, value, color: REGION_COLORS[i % REGION_COLORS.length] }))
  .sort((a, b) => b.value - a.value);
const totalRegion = regiones.reduce((a, r) => a + r.value, 0);

// Cohort retention mock heatmap
const COHORTS = ["Ene", "Feb", "Mar", "Abr", "May", "Jun"];
function retention(cohort: number, month: number): number | null {
  if (month < cohort) return null;
  const base = 100 - (month - cohort) * (12 + (cohort * 3) % 7);
  return Math.max(8, base);
}

// Salud del negocio = score compuesto
const salud = Math.round(
  (Math.min(metrics.conversion * 4, 100) * 0.25) +
    (metrics.precisionIA * 0.35) +
    (78 * 0.4),
);

export default function BIPage() {
  return (
    <div>
      <PageHeader
        title="Business Intelligence"
        description="Tablero ejecutivo · salud del negocio, market share e indicadores estratégicos"
      >
        <Link href="/bi/insights">
          <Button variant="outline" size="sm">
            <Lightbulb className="h-4 w-4" /> Insights IA
          </Button>
        </Link>
        <Link href="/bi/consultas">
          <Button variant="gradient" size="sm">
            <MessageSquareText className="h-4 w-4" /> Consultar con IA
          </Button>
        </Link>
      </PageHeader>

      {/* Big KPI tiles */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <BigTile label="Ingresos acumulados" value={formatCurrency(serie.reduce((a, s) => a + s.ingresos, 0))} delta={24.8} icon={DollarSign} tone="from-indigo-500 to-violet-500" />
        <BigTile label="Leads (12 meses)" value={formatCompact(serie.reduce((a, s) => a + s.leads, 0))} delta={16.2} icon={Users} tone="from-sky-500 to-cyan-500" />
        <BigTile label="Conversión global" value={`${metrics.conversion}%`} delta={3.2} icon={Target} tone="from-emerald-500 to-teal-500" />
        <BigTile label="Ticket promedio" value={formatCurrency(Math.round(metrics.ingresosMes / Math.max(metrics.ventasMes, 1)))} delta={5.4} icon={TrendingUp} tone="from-amber-500 to-orange-500" />
      </div>

      {/* Revenue/leads combined + salud gauge */}
      <div className="mt-6 grid grid-cols-1 gap-6 lg:grid-cols-3">
        <SectionCard
          title="Ingresos y leads"
          description="Tendencia combinada · últimos 12 meses"
          className="lg:col-span-2"
          action={
            <div className="flex gap-3 text-xs">
              <span className="flex items-center gap-1.5"><span className="h-2 w-2 rounded-full bg-chart-1" /> Ingresos</span>
              <span className="flex items-center gap-1.5"><span className="h-2 w-2 rounded-full bg-chart-2" /> Leads</span>
            </div>
          }
        >
          <AreaTrend
            data={serie}
            keys={[
              { key: "ingresos", name: "Ingresos", color: "var(--chart-1)" },
              { key: "leads", name: "Leads", color: "var(--chart-2)" },
            ]}
            height={300}
            formatter={(v) => formatCompact(v)}
          />
        </SectionCard>

        <SectionCard title="Salud del negocio" description="Score compuesto de performance">
          <RadialGauge value={salud} label="Score global" color="var(--chart-1)" height={220} />
          <div className="mt-2 space-y-2 text-sm">
            <HealthRow label="Conversión" value={`${metrics.conversion}%`} good={metrics.conversion >= 8} />
            <HealthRow label="Precisión IA" value={`${metrics.precisionIA}%`} good />
            <HealthRow label="Retención" value="78%" good />
            <HealthRow label="Tasa derivación" value={`${metrics.tasaDerivacion}%`} good={metrics.tasaDerivacion < 30} />
          </div>
        </SectionCard>
      </div>

      {/* Market share + cohort heatmap */}
      <div className="mt-6 grid grid-cols-1 gap-6 lg:grid-cols-3">
        <SectionCard title="Market share por región" description="Distribución de consultas">
          <DonutChart data={regiones} formatter={(v) => `${v} consultas`} />
          <div className="mt-4 space-y-2">
            {regiones.map((r) => (
              <div key={r.name} className="flex items-center gap-2 text-sm">
                <span className="h-2.5 w-2.5 rounded-full" style={{ background: r.color }} />
                <span className="flex-1 text-muted-foreground">{r.name}</span>
                <span className="font-medium">{((r.value / totalRegion) * 100).toFixed(1)}%</span>
              </div>
            ))}
          </div>
        </SectionCard>

        <SectionCard
          title="Retención por cohorte"
          description="% de leads activos por mes de ingreso"
          className="lg:col-span-2"
        >
          <div className="overflow-x-auto">
            <table className="w-full border-separate border-spacing-1 text-xs">
              <thead>
                <tr>
                  <th className="px-2 py-1 text-left font-medium text-muted-foreground">Cohorte</th>
                  {COHORTS.map((_, m) => (
                    <th key={m} className="px-2 py-1 text-center font-medium text-muted-foreground">
                      M{m}
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {COHORTS.map((c, ci) => (
                  <tr key={c}>
                    <td className="px-2 py-1 font-medium">{c} 2026</td>
                    {COHORTS.map((_, m) => {
                      const r = retention(ci, m);
                      return (
                        <td key={m} className="p-0.5">
                          {r === null ? (
                            <div className="h-9 rounded-md bg-muted/40" />
                          ) : (
                            <div
                              className="flex h-9 items-center justify-center rounded-md font-medium text-white"
                              style={{ backgroundColor: `rgba(99,102,241,${(r / 100) * 0.9 + 0.1})` }}
                            >
                              {r}%
                            </div>
                          )}
                        </td>
                      );
                    })}
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          <p className="mt-3 text-xs text-muted-foreground">
            Las cohortes recientes muestran mejor retención, reflejando el impacto del seguimiento automatizado con IA.
          </p>
        </SectionCard>
      </div>

      {/* Top performers + funnel summary */}
      <div className="mt-6 grid grid-cols-1 gap-6 lg:grid-cols-3">
        <SectionCard
          title="Top performers"
          description="Asesores con mayor impacto"
          className="lg:col-span-2"
          action={<Link href="/vendedores"><Button variant="ghost" size="sm">Ver equipo <ArrowRight className="h-3.5 w-3.5" /></Button></Link>}
        >
          <div className="space-y-3">
            {ranking.map((v, i) => (
              <div key={v.id} className="flex items-center gap-3 rounded-lg border border-border p-3">
                <div className="relative">
                  <Avatar name={v.nombre} color={v.avatarColor} />
                  {i === 0 && (
                    <span className="absolute -right-1 -top-1 flex h-4 w-4 items-center justify-center rounded-full bg-amber-400">
                      <Trophy className="h-2.5 w-2.5 text-white" />
                    </span>
                  )}
                </div>
                <div className="min-w-0 flex-1">
                  <p className="truncate text-sm font-medium">{v.nombre}</p>
                  <p className="text-xs text-muted-foreground">{v.conversion}% conversión · {v.ventasMes} ventas</p>
                </div>
                <div className="text-right">
                  <p className="text-sm font-semibold">{formatCurrency(v.ingresosMes)}</p>
                  <p className="text-[11px] text-muted-foreground">⭐ {v.rating}</p>
                </div>
              </div>
            ))}
          </div>
        </SectionCard>

        <SectionCard title="Eficiencia del funnel" description="Conversión etapa a etapa">
          <div className="space-y-3">
            {funnel.map((f, i) => {
              const prev = i === 0 ? f.valor : funnel[i - 1].valor;
              const rate = prev ? Math.round((f.valor / prev) * 100) : 100;
              return (
                <div key={f.etapa} className="flex items-center justify-between rounded-lg bg-muted/40 px-3 py-2 text-sm">
                  <span className="font-medium">{f.etapa}</span>
                  <div className="flex items-center gap-2">
                    <span className="text-muted-foreground">{f.valor}</span>
                    {i > 0 && <Badge variant={rate >= 60 ? "success" : rate >= 40 ? "warning" : "danger"}>{rate}%</Badge>}
                  </div>
                </div>
              );
            })}
          </div>
          <Link href="/bi/insights" className="mt-4 flex items-center justify-center gap-1.5 rounded-lg border border-border py-2 text-sm font-medium text-indigo-600 hover:bg-accent dark:text-indigo-400">
            <Sparkles className="h-4 w-4" /> Ver recomendaciones IA
          </Link>
        </SectionCard>
      </div>
    </div>
  );
}

function BigTile({
  label,
  value,
  delta,
  icon: Icon,
  tone,
}: {
  label: string;
  value: string;
  delta: number;
  icon: typeof DollarSign;
  tone: string;
}) {
  return (
    <div className="relative overflow-hidden rounded-xl border border-border bg-card p-5 shadow-sm">
      <div className={cn("absolute -right-6 -top-6 h-20 w-20 rounded-full bg-gradient-to-br opacity-15", tone)} />
      <div className={cn("flex h-11 w-11 items-center justify-center rounded-xl bg-gradient-to-br text-white", tone)}>
        <Icon className="h-5 w-5" />
      </div>
      <p className="mt-3 text-sm font-medium text-muted-foreground">{label}</p>
      <p className="mt-1 text-2xl font-bold tracking-tight">{value}</p>
      <p className="mt-1 text-xs font-semibold text-emerald-600 dark:text-emerald-400">+{delta}% interanual</p>
    </div>
  );
}

function HealthRow({ label, value, good }: { label: string; value: string; good: boolean }) {
  return (
    <div className="flex items-center justify-between">
      <span className="flex items-center gap-1.5 text-muted-foreground">
        <Activity className={cn("h-3.5 w-3.5", good ? "text-emerald-500" : "text-amber-500")} />
        {label}
      </span>
      <span className="font-medium">{value}</span>
    </div>
  );
}
