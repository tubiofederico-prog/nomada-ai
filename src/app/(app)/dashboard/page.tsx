"use client";

import Link from "next/link";
import {
  Users,
  MessageSquare,
  TrendingUp,
  DollarSign,
  Bot,
  UserCheck,
  ArrowRight,
  Sparkles,
  Trophy,
  Activity,
} from "lucide-react";
import { PageHeader, SectionCard } from "@/components/shared/page-header";
import { KpiCard } from "@/components/shared/kpi-card";
import { AreaTrend, BarSeries, DonutChart } from "@/components/shared/charts";
import { Button } from "@/components/ui/button";
import { Avatar } from "@/components/ui/avatar";
import { Progress } from "@/components/ui/progress";
import { Badge } from "@/components/ui/badge";
import {
  metrics,
  serieMensual,
  leadsPorCanal,
  funnelData,
  topDestinos,
  vendedores,
  actividadReciente,
} from "@/lib/data";
import { formatCompact, formatCurrency, relativeTime } from "@/lib/utils";

const serie = serieMensual();
const canales = leadsPorCanal();
const funnel = funnelData();
const top = topDestinos(5);
const ranking = [...vendedores].sort((a, b) => b.ingresosMes - a.ingresosMes);
const actividad = actividadReciente();
const maxFunnel = Math.max(...funnel.map((f) => f.valor));

export default function DashboardPage() {
  return (
    <div>
      <PageHeader
        title="Dashboard Ejecutivo"
        description="Visión general del rendimiento comercial y la operación de IA · Junio 2026"
      >
        <Button variant="outline" size="sm">
          <Activity className="h-4 w-4" /> Últimos 30 días
        </Button>
        <Link href="/analytics">
          <Button size="sm" variant="gradient">
            <Sparkles className="h-4 w-4" /> Ver Analytics
          </Button>
        </Link>
      </PageHeader>

      {/* KPIs */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <KpiCard label="Leads totales" value={formatCompact(metrics.leadsTotales)} delta={12.4} icon={Users} tone="indigo" hint="vs mes anterior" />
        <KpiCard label="Conversaciones activas" value={metrics.conversacionesActivas} delta={8.1} icon={MessageSquare} tone="sky" hint="en curso" />
        <KpiCard label="Ventas del mes" value={metrics.ventasMes} delta={18.7} icon={TrendingUp} tone="emerald" hint="cerradas" />
        <KpiCard label="Ingresos del mes" value={formatCurrency(metrics.ingresosMes)} delta={22.3} icon={DollarSign} tone="violet" hint="facturado" />
      </div>

      <div className="mt-4 grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <KpiCard label="Conversión global" value={`${metrics.conversion}%`} delta={3.2} icon={TrendingUp} tone="amber" />
        <KpiCard label="Atendidos por IA" value={formatCompact(metrics.leadsIA)} delta={31.5} icon={Bot} tone="indigo" hint={`${Math.round((metrics.leadsIA / metrics.leadsTotales) * 100)}% del total`} />
        <KpiCard label="Derivados a humano" value={formatCompact(metrics.leadsHumano)} delta={-4.8} icon={UserCheck} tone="rose" />
        <KpiCard label="Precisión IA" value={`${metrics.precisionIA}%`} delta={1.9} icon={Sparkles} tone="emerald" hint={`${metrics.ahorroHoras} h ahorradas`} />
      </div>

      {/* Charts row */}
      <div className="mt-6 grid grid-cols-1 gap-6 lg:grid-cols-3">
        <SectionCard
          title="Rendimiento comercial"
          description="Leads, ventas e ingresos · últimos 12 meses"
          className="lg:col-span-2"
          action={
            <div className="flex gap-3 text-xs">
              <span className="flex items-center gap-1.5"><span className="h-2 w-2 rounded-full bg-chart-1" /> Leads</span>
              <span className="flex items-center gap-1.5"><span className="h-2 w-2 rounded-full bg-chart-3" /> Ventas</span>
            </div>
          }
        >
          <AreaTrend
            data={serie}
            keys={[
              { key: "leads", name: "Leads", color: "var(--chart-1)" },
              { key: "ventas", name: "Ventas", color: "var(--chart-3)" },
            ]}
          />
        </SectionCard>

        <SectionCard title="Leads por canal" description="Distribución de origen">
          <DonutChart
            data={canales.map((c) => ({ name: c.canal, value: c.cantidad, color: c.color }))}
            formatter={(v) => `${v} leads`}
          />
          <div className="mt-4 space-y-2">
            {canales.map((c) => (
              <div key={c.canal} className="flex items-center gap-2 text-sm">
                <span className="h-2.5 w-2.5 rounded-full" style={{ background: c.color }} />
                <span className="flex-1 text-muted-foreground">{c.canal}</span>
                <span className="font-medium">{c.cantidad}</span>
              </div>
            ))}
          </div>
        </SectionCard>
      </div>

      {/* Funnel + Ingresos */}
      <div className="mt-6 grid grid-cols-1 gap-6 lg:grid-cols-3">
        <SectionCard title="Funnel de conversión" description="Recorrido del lead en el pipeline">
          <div className="space-y-3">
            {funnel.map((f, i) => (
              <div key={f.etapa}>
                <div className="mb-1 flex items-center justify-between text-sm">
                  <span className="font-medium">{f.etapa}</span>
                  <span className="text-muted-foreground">{f.valor}</span>
                </div>
                <Progress
                  value={(f.valor / maxFunnel) * 100}
                  indicatorClassName={
                    ["bg-chart-1", "bg-chart-2", "bg-chart-3", "bg-chart-4", "bg-chart-5", "bg-emerald-500"][i]
                  }
                />
              </div>
            ))}
          </div>
        </SectionCard>

        <SectionCard
          title="Ingresos mensuales"
          description="Facturación cerrada por mes"
          className="lg:col-span-2"
        >
          <BarSeries
            data={serie}
            xKey="mes"
            bars={[{ key: "ingresos", name: "Ingresos", color: "var(--chart-1)" }]}
            formatter={(v) => formatCurrency(v)}
          />
        </SectionCard>
      </div>

      {/* Top destinos + Top vendedores + Actividad */}
      <div className="mt-6 grid grid-cols-1 gap-6 lg:grid-cols-3">
        <SectionCard
          title="Top destinos"
          description="Más consultados"
          action={<Link href="/productos/destinos"><Button variant="ghost" size="sm">Ver todos <ArrowRight className="h-3.5 w-3.5" /></Button></Link>}
        >
          <div className="space-y-3">
            {top.map((d, i) => (
              <div key={d.id} className="flex items-center gap-3">
                <div className={`flex h-10 w-10 items-center justify-center rounded-lg bg-gradient-to-br ${d.imagen} text-lg`}>
                  {d.emoji}
                </div>
                <div className="min-w-0 flex-1">
                  <p className="truncate text-sm font-medium">{d.nombre}</p>
                  <p className="text-xs text-muted-foreground">{d.pais}</p>
                </div>
                <div className="text-right">
                  <p className="text-sm font-semibold">{d.consultas}</p>
                  <p className="text-[11px] text-emerald-600 dark:text-emerald-400">+{d.tendencia}%</p>
                </div>
              </div>
            ))}
          </div>
        </SectionCard>

        <SectionCard
          title="Top vendedores"
          description="Ranking por ingresos"
          action={<Link href="/vendedores"><Button variant="ghost" size="sm">Ver todos <ArrowRight className="h-3.5 w-3.5" /></Button></Link>}
        >
          <div className="space-y-3">
            {ranking.map((v, i) => (
              <div key={v.id} className="flex items-center gap-3">
                <div className="relative">
                  <Avatar name={v.nombre} color={v.avatarColor} />
                  {i === 0 && (
                    <span className="absolute -right-1 -top-1 flex h-4 w-4 items-center justify-center rounded-full bg-amber-400 text-[9px]">
                      <Trophy className="h-2.5 w-2.5 text-white" />
                    </span>
                  )}
                </div>
                <div className="min-w-0 flex-1">
                  <p className="truncate text-sm font-medium">{v.nombre}</p>
                  <p className="text-xs text-muted-foreground">{v.conversion}% conversión</p>
                </div>
                <span className="text-sm font-semibold">{formatCompact(v.ingresosMes)}</span>
              </div>
            ))}
          </div>
        </SectionCard>

        <SectionCard
          title="Actividad reciente"
          description="Eventos en tiempo real"
          action={<Badge variant="success" className="gap-1"><span className="h-1.5 w-1.5 animate-pulse rounded-full bg-emerald-500" /> Live</Badge>}
        >
          <div className="space-y-3">
            {actividad.slice(0, 6).map((a) => (
              <div key={a.id} className="flex gap-3">
                <div className="mt-0.5 flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-muted">
                  <Activity className="h-3.5 w-3.5 text-muted-foreground" />
                </div>
                <div className="min-w-0 flex-1">
                  <p className="text-xs font-medium">{a.tipo}</p>
                  <p className="truncate text-xs text-muted-foreground">{a.descripcion}</p>
                  <p className="mt-0.5 text-[10px] text-muted-foreground/70">{relativeTime(a.hora)}</p>
                </div>
              </div>
            ))}
          </div>
        </SectionCard>
      </div>
    </div>
  );
}
