"use client";

import * as React from "react";
import Link from "next/link";
import {
  Users,
  TrendingUp,
  ShoppingBag,
  DollarSign,
  Download,
  BarChart3,
  Sparkles,
  ArrowRight,
} from "lucide-react";
import { PageHeader, SectionCard } from "@/components/shared/page-header";
import { KpiCard } from "@/components/shared/kpi-card";
import { AreaTrend, BarSeries, DonutChart } from "@/components/shared/charts";
import { Button } from "@/components/ui/button";
import { Select } from "@/components/ui/select";
import { Progress } from "@/components/ui/progress";
import { Avatar } from "@/components/ui/avatar";
import {
  metrics,
  serieMensual,
  leadsPorCanal,
  funnelData,
  topDestinos,
  vendedores,
} from "@/lib/data";
import { formatCompact, formatCurrency } from "@/lib/utils";

const serie = serieMensual();
const canales = leadsPorCanal();
const funnel = funnelData();
const top = topDestinos(7);
const maxFunnel = Math.max(...funnel.map((f) => f.valor));
const maxConsultas = Math.max(...top.map((d) => d.consultas));
const ranking = [...vendedores].sort((a, b) => b.ingresosMes - a.ingresosMes);

const RANGOS: Record<string, string> = {
  "7d": "Últimos 7 días",
  "30d": "Últimos 30 días",
  "90d": "Últimos 90 días",
  "12m": "Últimos 12 meses",
};

export default function AnalyticsPage() {
  const [rango, setRango] = React.useState("30d");

  return (
    <div>
      <PageHeader
        title="Dashboard Comercial"
        description="Métricas de captación, conversión y facturación en tiempo real"
      >
        <Select
          value={rango}
          onChange={(e) => setRango(e.target.value)}
          className="w-44"
        >
          {Object.entries(RANGOS).map(([k, v]) => (
            <option key={k} value={k}>
              {v}
            </option>
          ))}
        </Select>
        <Link href="/analytics/reportes">
          <Button variant="outline" size="sm">
            <Download className="h-4 w-4" /> Reportes
          </Button>
        </Link>
        <Link href="/analytics/comparativas">
          <Button variant="gradient" size="sm">
            <BarChart3 className="h-4 w-4" /> Comparativas
          </Button>
        </Link>
      </PageHeader>

      {/* KPIs */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <KpiCard
          label="Leads captados"
          value={formatCompact(metrics.leadsTotales)}
          delta={12.4}
          icon={Users}
          tone="indigo"
          hint={RANGOS[rango]}
        />
        <KpiCard
          label="Tasa de conversión"
          value={`${metrics.conversion}%`}
          delta={3.2}
          icon={TrendingUp}
          tone="emerald"
          hint="leads → ventas"
        />
        <KpiCard
          label="Ventas cerradas"
          value={metrics.ventasMes}
          delta={18.7}
          icon={ShoppingBag}
          tone="sky"
          hint="paquetes vendidos"
        />
        <KpiCard
          label="Ingresos"
          value={formatCurrency(metrics.ingresosMes)}
          delta={22.3}
          icon={DollarSign}
          tone="violet"
          hint="facturación cerrada"
        />
      </div>

      {/* Big trend + canal donut */}
      <div className="mt-6 grid grid-cols-1 gap-6 lg:grid-cols-3">
        <SectionCard
          title="Evolución de leads y ventas"
          description="Captación vs cierres · últimos 12 meses"
          className="lg:col-span-2"
          action={
            <div className="flex gap-3 text-xs">
              <span className="flex items-center gap-1.5">
                <span className="h-2 w-2 rounded-full bg-chart-1" /> Leads
              </span>
              <span className="flex items-center gap-1.5">
                <span className="h-2 w-2 rounded-full bg-chart-3" /> Ventas
              </span>
            </div>
          }
        >
          <AreaTrend
            data={serie}
            keys={[
              { key: "leads", name: "Leads", color: "var(--chart-1)" },
              { key: "ventas", name: "Ventas", color: "var(--chart-3)" },
            ]}
            height={300}
          />
        </SectionCard>

        <SectionCard title="Leads por canal" description="Origen de la demanda">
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

      {/* Ingresos por mes + funnel */}
      <div className="mt-6 grid grid-cols-1 gap-6 lg:grid-cols-3">
        <SectionCard
          title="Ingresos por mes"
          description="Facturación cerrada"
          className="lg:col-span-2"
        >
          <BarSeries
            data={serie}
            xKey="mes"
            bars={[{ key: "ingresos", name: "Ingresos", color: "var(--chart-1)" }]}
            formatter={(v) => formatCurrency(v)}
            height={300}
          />
        </SectionCard>

        <SectionCard title="Funnel de conversión" description="Recorrido en el pipeline">
          <div className="space-y-3">
            {funnel.map((f, i) => {
              const prev = i === 0 ? f.valor : funnel[i - 1].valor;
              const rate = prev ? Math.round((f.valor / prev) * 100) : 100;
              return (
                <div key={f.etapa}>
                  <div className="mb-1 flex items-center justify-between text-sm">
                    <span className="font-medium">{f.etapa}</span>
                    <span className="text-muted-foreground">
                      {f.valor}
                      {i > 0 && <span className="ml-1.5 text-[11px]">({rate}%)</span>}
                    </span>
                  </div>
                  <Progress
                    value={(f.valor / maxFunnel) * 100}
                    indicatorClassName={
                      ["bg-chart-1", "bg-chart-2", "bg-chart-3", "bg-chart-4", "bg-chart-5", "bg-emerald-500"][i]
                    }
                  />
                </div>
              );
            })}
          </div>
        </SectionCard>
      </div>

      {/* Top destinos horizontal + vendedores comparison */}
      <div className="mt-6 grid grid-cols-1 gap-6 lg:grid-cols-2">
        <SectionCard
          title="Top destinos por consultas"
          description="Demanda por destino"
          action={
            <Link href="/productos/destinos">
              <Button variant="ghost" size="sm">
                Ver todos <ArrowRight className="h-3.5 w-3.5" />
              </Button>
            </Link>
          }
        >
          <div className="space-y-3">
            {top.map((d) => (
              <div key={d.id} className="flex items-center gap-3">
                <div
                  className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-gradient-to-br ${d.imagen} text-base`}
                >
                  {d.emoji}
                </div>
                <div className="min-w-0 flex-1">
                  <div className="mb-1 flex items-center justify-between text-sm">
                    <span className="truncate font-medium">{d.nombre}</span>
                    <span className="text-muted-foreground">{d.consultas}</span>
                  </div>
                  <Progress value={(d.consultas / maxConsultas) * 100} indicatorClassName="bg-chart-1" />
                </div>
              </div>
            ))}
          </div>
        </SectionCard>

        <SectionCard
          title="Performance de vendedores"
          description="Ingresos del mes por asesor"
          action={
            <Link href="/vendedores">
              <Button variant="ghost" size="sm">
                Ver equipo <ArrowRight className="h-3.5 w-3.5" />
              </Button>
            </Link>
          }
        >
          <BarSeries
            data={ranking.map((v) => ({ nombre: v.nombre.split(" ")[0], ingresos: v.ingresosMes }))}
            xKey="nombre"
            layout="vertical"
            bars={[{ key: "ingresos", name: "Ingresos", color: "var(--chart-4)" }]}
            formatter={(v) => formatCurrency(v)}
            height={220}
          />
          <div className="mt-4 space-y-2 border-t border-border pt-4">
            {ranking.map((v) => (
              <div key={v.id} className="flex items-center gap-3 text-sm">
                <Avatar name={v.nombre} color={v.avatarColor} className="h-7 w-7 text-[11px]" />
                <span className="flex-1 truncate">{v.nombre}</span>
                <span className="text-muted-foreground">{v.conversion}%</span>
                <span className="w-20 text-right font-medium">{formatCompact(v.ingresosMes)}</span>
              </div>
            ))}
          </div>
        </SectionCard>
      </div>

      <div className="mt-6 flex items-center justify-between rounded-xl border border-border bg-gradient-to-r from-indigo-500/5 to-violet-500/5 p-5">
        <div className="flex items-center gap-3">
          <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-indigo-500/12">
            <Sparkles className="h-5 w-5 text-indigo-500" />
          </div>
          <div>
            <p className="text-sm font-semibold">¿Querés explorar estos datos con IA?</p>
            <p className="text-xs text-muted-foreground">
              Hacé preguntas en lenguaje natural y obtené análisis al instante.
            </p>
          </div>
        </div>
        <Link href="/bi/consultas">
          <Button variant="gradient" size="sm">
            Consultar IA <ArrowRight className="h-3.5 w-3.5" />
          </Button>
        </Link>
      </div>
    </div>
  );
}
