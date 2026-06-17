"use client";

import Link from "next/link";
import {
  Bot,
  MessageSquare,
  CheckCircle2,
  UserCheck,
  Sparkles,
  Clock,
  ArrowRight,
  Brain,
  Settings,
  PlayCircle,
  Library,
  Target,
  Zap,
  Gauge,
} from "lucide-react";
import { PageHeader, SectionCard } from "@/components/shared/page-header";
import { KpiCard } from "@/components/shared/kpi-card";
import { AreaTrend, DonutChart, BarSeries, RadialGauge } from "@/components/shared/charts";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Progress } from "@/components/ui/progress";
import { metrics, serieMensual, conversaciones } from "@/lib/data";
import { formatCompact, formatNumber, relativeTime } from "@/lib/utils";

const serie = serieMensual().map((m) => ({
  mes: m.mes,
  ia: m.ia,
  humanas: Math.max(m.leads - m.ia, 0),
}));

const ESTADO_COLOR: Record<string, string> = {
  Abierta: "var(--chart-1)",
  Pendiente: "var(--chart-4)",
  Resuelta: "var(--chart-3)",
  Derivada: "var(--chart-5)",
};
const ESTADOS = ["Abierta", "Pendiente", "Resuelta", "Derivada"] as const;
const porEstado = ESTADOS.map((e) => ({
  name: e,
  value: conversaciones.filter((c) => c.estado === e).length,
  color: ESTADO_COLOR[e],
}));

const intencionesMap = conversaciones.reduce<Record<string, number>>((acc, c) => {
  acc[c.intencion] = (acc[c.intencion] ?? 0) + 1;
  return acc;
}, {});
const intenciones = Object.entries(intencionesMap)
  .map(([intencion, cantidad]) => ({ intencion, cantidad }))
  .sort((a, b) => b.cantidad - a.cantidad);

const activas = conversaciones.filter((c) => c.estado === "Abierta" || c.estado === "Pendiente").length;
const resueltas = conversaciones.filter((c) => c.estado === "Resuelta").length;

const recientesIA = conversaciones
  .filter((c) => c.asignado === "IA")
  .sort((a, b) => +new Date(b.ultimaActividad) - +new Date(a.ultimaActividad))
  .slice(0, 6);

const sentimientos = [
  { label: "Positivo", value: 62, color: "bg-emerald-500" },
  { label: "Neutral", value: 28, color: "bg-sky-500" },
  { label: "Negativo", value: 10, color: "bg-rose-500" },
];

const skills = [
  { label: "Comprensión de intención", value: 96.1 },
  { label: "Extracción de datos", value: 91.4 },
  { label: "Cotización automática", value: 88.7 },
  { label: "Calidad de respuesta", value: 93.2 },
];

export default function IADashboardPage() {
  return (
    <div>
      <PageHeader
        title="IA Conversacional"
        description="Nora · asistente virtual de Nómada AI · rendimiento y supervisión en tiempo real"
      >
        <Link href="/ia/conocimiento">
          <Button variant="outline" size="sm">
            <Library className="h-4 w-4" /> Base de conocimiento
          </Button>
        </Link>
        <Link href="/ia/configuracion">
          <Button variant="outline" size="sm">
            <Settings className="h-4 w-4" /> Configuración
          </Button>
        </Link>
        <Link href="/ia/simulador">
          <Button size="sm" variant="gradient">
            <PlayCircle className="h-4 w-4" /> Probar simulador
          </Button>
        </Link>
      </PageHeader>

      {/* KPIs */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-5">
        <KpiCard label="Conversaciones activas" value={activas} delta={8.1} icon={MessageSquare} tone="sky" hint="en curso" />
        <KpiCard label="Resueltas por IA" value={resueltas} delta={14.6} icon={CheckCircle2} tone="emerald" hint="sin intervención" />
        <KpiCard label="Tasa de derivación" value={`${metrics.tasaDerivacion}%`} delta={-3.4} icon={UserCheck} tone="amber" hint="a humano" />
        <KpiCard label="Precisión IA" value={`${metrics.precisionIA}%`} delta={1.9} icon={Sparkles} tone="indigo" hint="respuestas correctas" />
        <KpiCard label="Ahorro de tiempo" value={`${formatNumber(metrics.ahorroHoras)} h`} delta={22.7} icon={Clock} tone="violet" hint="acumulado" />
      </div>

      {/* Trend + Donut */}
      <div className="mt-6 grid grid-cols-1 gap-6 lg:grid-cols-3">
        <SectionCard
          title="Conversaciones IA vs humanas"
          description="Atención automática vs manual · últimos 12 meses"
          className="lg:col-span-2"
          action={
            <div className="flex gap-3 text-xs">
              <span className="flex items-center gap-1.5"><span className="h-2 w-2 rounded-full bg-chart-1" /> IA</span>
              <span className="flex items-center gap-1.5"><span className="h-2 w-2 rounded-full bg-chart-4" /> Humanas</span>
            </div>
          }
        >
          <AreaTrend
            data={serie}
            keys={[
              { key: "ia", name: "IA", color: "var(--chart-1)" },
              { key: "humanas", name: "Humanas", color: "var(--chart-4)" },
            ]}
          />
        </SectionCard>

        <SectionCard title="Conversaciones por estado" description="Distribución actual">
          <DonutChart data={porEstado} formatter={(v) => `${v} conversaciones`} />
          <div className="mt-4 space-y-2">
            {porEstado.map((e) => (
              <div key={e.name} className="flex items-center gap-2 text-sm">
                <span className="h-2.5 w-2.5 rounded-full" style={{ background: e.color }} />
                <span className="flex-1 text-muted-foreground">{e.name}</span>
                <span className="font-medium">{e.value}</span>
              </div>
            ))}
          </div>
        </SectionCard>
      </div>

      {/* Intenciones + Rendimiento */}
      <div className="mt-6 grid grid-cols-1 gap-6 lg:grid-cols-3">
        <SectionCard
          title="Intenciones detectadas"
          description="Clasificación automática de consultas"
          className="lg:col-span-2"
        >
          <BarSeries
            data={intenciones}
            xKey="intencion"
            layout="vertical"
            height={260}
            bars={[{ key: "cantidad", name: "Conversaciones", color: "var(--chart-1)" }]}
            formatter={(v) => `${v} conversaciones`}
          />
        </SectionCard>

        <SectionCard
          title="Rendimiento de la IA"
          description="Precisión global del modelo"
          action={<Badge variant="success" className="gap-1"><Zap className="h-3 w-3" /> Óptimo</Badge>}
        >
          <RadialGauge value={metrics.precisionIA} label="Precisión" color="var(--chart-1)" />
          <div className="mt-2 space-y-3">
            {skills.map((s) => (
              <div key={s.label}>
                <div className="mb-1 flex items-center justify-between text-xs">
                  <span className="text-muted-foreground">{s.label}</span>
                  <span className="font-medium">{s.value}%</span>
                </div>
                <Progress value={s.value} indicatorClassName="bg-gradient-to-r from-indigo-500 to-violet-500" />
              </div>
            ))}
          </div>
        </SectionCard>
      </div>

      {/* Sentimiento + Recientes */}
      <div className="mt-6 grid grid-cols-1 gap-6 lg:grid-cols-3">
        <SectionCard title="Análisis de sentimiento" description="Tono de las conversaciones">
          <div className="space-y-4">
            {sentimientos.map((s) => (
              <div key={s.label}>
                <div className="mb-1 flex items-center justify-between text-sm">
                  <span className="font-medium">{s.label}</span>
                  <span className="text-muted-foreground">{s.value}%</span>
                </div>
                <Progress value={s.value} indicatorClassName={s.color} />
              </div>
            ))}
          </div>
          <div className="mt-5 grid grid-cols-2 gap-3">
            <div className="rounded-lg border border-border bg-muted/30 p-3">
              <div className="flex items-center gap-1.5 text-xs text-muted-foreground"><Target className="h-3.5 w-3.5" /> Resolución</div>
              <p className="mt-1 text-xl font-bold">{Math.round((resueltas / conversaciones.length) * 100)}%</p>
            </div>
            <div className="rounded-lg border border-border bg-muted/30 p-3">
              <div className="flex items-center gap-1.5 text-xs text-muted-foreground"><Gauge className="h-3.5 w-3.5" /> T. respuesta</div>
              <p className="mt-1 text-xl font-bold">1.4 s</p>
            </div>
          </div>
        </SectionCard>

        <SectionCard
          title="Conversaciones atendidas por Nora"
          description="Actividad reciente del asistente"
          className="lg:col-span-2"
          action={<Link href="/bandeja"><Button variant="ghost" size="sm">Ir a la bandeja <ArrowRight className="h-3.5 w-3.5" /></Button></Link>}
        >
          <div className="divide-y divide-border">
            {recientesIA.map((c) => (
              <Link
                key={c.id}
                href="/bandeja"
                className="-mx-2 flex items-center gap-3 rounded-lg px-2 py-2.5 transition-colors hover:bg-accent"
              >
                <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-gradient-to-br from-indigo-500 to-violet-500 text-white">
                  <Bot className="h-4 w-4" />
                </div>
                <div className="min-w-0 flex-1">
                  <div className="flex items-center gap-2">
                    <p className="truncate text-sm font-medium">{c.lead}</p>
                    <Badge variant="outline" className="shrink-0">{c.intencion}</Badge>
                  </div>
                  <p className="truncate text-xs text-muted-foreground">{c.ultimoMensaje}</p>
                </div>
                <div className="shrink-0 text-right">
                  <Badge
                    variant={
                      c.estado === "Resuelta" ? "success" : c.estado === "Derivada" ? "slate" : c.estado === "Pendiente" ? "warning" : "info"
                    }
                  >
                    {c.estado}
                  </Badge>
                  <p className="mt-1 text-[10px] text-muted-foreground/70">{relativeTime(c.ultimaActividad)}</p>
                </div>
              </Link>
            ))}
          </div>
        </SectionCard>
      </div>

      {/* CTA banner */}
      <div className="mt-6 overflow-hidden rounded-xl border border-border bg-gradient-to-r from-indigo-500/10 via-violet-500/10 to-transparent p-6">
        <div className="flex flex-col items-start gap-4 sm:flex-row sm:items-center sm:justify-between">
          <div className="flex items-center gap-4">
            <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-gradient-to-br from-indigo-500 to-violet-500 text-white">
              <Brain className="h-6 w-6" />
            </div>
            <div>
              <h3 className="text-base font-semibold">Entrená y optimizá a Nora</h3>
              <p className="text-sm text-muted-foreground">
                Ajustá la personalidad, las reglas de escalamiento y nutrí la base de conocimiento para mejorar la precisión.
              </p>
            </div>
          </div>
          <div className="flex shrink-0 gap-2">
            <Link href="/ia/simulador"><Button variant="outline" size="sm"><PlayCircle className="h-4 w-4" /> Simulador</Button></Link>
            <Link href="/ia/configuracion"><Button variant="gradient" size="sm"><Settings className="h-4 w-4" /> Configurar IA</Button></Link>
          </div>
        </div>
      </div>
    </div>
  );
}
