"use client";

import * as React from "react";
import { ArrowUpRight, ArrowDownRight, Download, GitCompareArrows, Minus } from "lucide-react";
import { PageHeader, SectionCard } from "@/components/shared/page-header";
import { Button } from "@/components/ui/button";
import { Select } from "@/components/ui/select";
import { Badge } from "@/components/ui/badge";
import { BarSeries, LineSeries } from "@/components/shared/charts";
import {
  Table,
  TableHeader,
  TableBody,
  TableRow,
  TableHead,
  TableCell,
} from "@/components/ui/table";
import { metrics, serieMensual } from "@/lib/data";
import { formatCurrency, formatNumber, cn } from "@/lib/utils";

const serie = serieMensual();

// Métricas de comparación (mes actual vs mes anterior vs año anterior)
const cmp = [
  { key: "leads", label: "Leads captados", actual: 248, mesAnterior: 221, anioAnterior: 178, fmt: (n: number) => formatNumber(n) },
  { key: "ventas", label: "Ventas cerradas", actual: metrics.ventasMes, mesAnterior: 152, anioAnterior: 119, fmt: (n: number) => formatNumber(n) },
  { key: "ingresos", label: "Ingresos", actual: 642800, mesAnterior: 581400, anioAnterior: 472300, fmt: (n: number) => formatCurrency(n) },
  { key: "conversion", label: "Conversión", actual: metrics.conversion, mesAnterior: 8.4, anioAnterior: 7.1, fmt: (n: number) => `${n}%` },
];

function delta(actual: number, base: number) {
  return +(((actual - base) / base) * 100).toFixed(1);
}

// Serie año actual vs año anterior (12 meses) — derivada del dataset
const serieComparada = serie.map((s) => ({
  mes: s.mes,
  actual: s.ingresos,
  anterior: Math.round(s.ingresos * (0.78 + (s.leads % 7) / 50)),
}));

const groupedBars = [
  { metrica: "Leads", actual: 248, mesAnt: 221, anioAnt: 178 },
  { metrica: "Ventas", actual: metrics.ventasMes, mesAnt: 152, anioAnt: 119 },
  { metrica: "Conv. %", actual: metrics.conversion, mesAnt: 8.4, anioAnt: 7.1 },
];

export default function ComparativasPage() {
  const [periodo, setPeriodo] = React.useState("mes");

  return (
    <div>
      <PageHeader
        title="Comparativas"
        description="Mes actual vs mes anterior vs año anterior · evolución y deltas"
      >
        <Select value={periodo} onChange={(e) => setPeriodo(e.target.value)} className="w-48">
          <option value="mes">Junio 2026</option>
          <option value="may">Mayo 2026</option>
          <option value="q2">Q2 2026</option>
        </Select>
        <Button variant="gradient" size="sm">
          <Download className="h-4 w-4" /> Exportar comparativa
        </Button>
      </PageHeader>

      {/* 3-way comparison cards */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
        {cmp.map((m) => {
          const dMes = delta(m.actual, m.mesAnterior);
          const dAnio = delta(m.actual, m.anioAnterior);
          return (
            <div key={m.key} className="rounded-xl border border-border bg-card p-5 shadow-sm">
              <p className="text-sm font-medium text-muted-foreground">{m.label}</p>
              <p className="mt-2 text-3xl font-bold tracking-tight">{m.fmt(m.actual)}</p>
              <div className="mt-4 space-y-2 border-t border-border pt-3 text-xs">
                <div className="flex items-center justify-between">
                  <span className="text-muted-foreground">vs mes anterior</span>
                  <DeltaPill value={dMes} />
                </div>
                <div className="flex items-center justify-between">
                  <span className="text-muted-foreground">vs año anterior</span>
                  <DeltaPill value={dAnio} />
                </div>
              </div>
            </div>
          );
        })}
      </div>

      {/* Grouped bars + line overlay */}
      <div className="mt-6 grid grid-cols-1 gap-6 lg:grid-cols-2">
        <SectionCard
          title="Comparación por métrica"
          description="Actual vs mes anterior vs año anterior"
          action={
            <div className="flex gap-3 text-xs">
              <span className="flex items-center gap-1.5"><span className="h-2 w-2 rounded-full bg-chart-1" /> Actual</span>
              <span className="flex items-center gap-1.5"><span className="h-2 w-2 rounded-full bg-chart-3" /> Mes ant.</span>
              <span className="flex items-center gap-1.5"><span className="h-2 w-2 rounded-full bg-chart-5" /> Año ant.</span>
            </div>
          }
        >
          <BarSeries
            data={groupedBars}
            xKey="metrica"
            bars={[
              { key: "actual", name: "Actual", color: "var(--chart-1)" },
              { key: "mesAnt", name: "Mes anterior", color: "var(--chart-3)" },
              { key: "anioAnt", name: "Año anterior", color: "var(--chart-5)" },
            ]}
            height={300}
          />
        </SectionCard>

        <SectionCard
          title="Ingresos: año actual vs anterior"
          description="Evolución mensual interanual"
          action={
            <div className="flex gap-3 text-xs">
              <span className="flex items-center gap-1.5"><span className="h-2 w-2 rounded-full bg-chart-1" /> 2026</span>
              <span className="flex items-center gap-1.5"><span className="h-2 w-2 rounded-full bg-chart-4" /> 2025</span>
            </div>
          }
        >
          <LineSeries
            data={serieComparada}
            xKey="mes"
            lines={[
              { key: "actual", name: "2026", color: "var(--chart-1)" },
              { key: "anterior", name: "2025", color: "var(--chart-4)" },
            ]}
            formatter={(v) => formatCurrency(v)}
            height={300}
          />
        </SectionCard>
      </div>

      {/* Comparison table */}
      <div className="mt-6">
        <SectionCard
          title="Tabla comparativa detallada"
          description="Variaciones absolutas y porcentuales"
          action={<Badge variant="info" className="gap-1"><GitCompareArrows className="h-3 w-3" /> Interanual</Badge>}
        >
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Métrica</TableHead>
                <TableHead className="text-right">Actual</TableHead>
                <TableHead className="text-right">Mes anterior</TableHead>
                <TableHead className="text-right">Δ Mes</TableHead>
                <TableHead className="text-right">Año anterior</TableHead>
                <TableHead className="text-right">Δ Año</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {cmp.map((m) => {
                const dMes = delta(m.actual, m.mesAnterior);
                const dAnio = delta(m.actual, m.anioAnterior);
                return (
                  <TableRow key={m.key}>
                    <TableCell className="font-medium">{m.label}</TableCell>
                    <TableCell className="text-right font-semibold">{m.fmt(m.actual)}</TableCell>
                    <TableCell className="text-right text-muted-foreground">{m.fmt(m.mesAnterior)}</TableCell>
                    <TableCell className="text-right">
                      <DeltaPill value={dMes} />
                    </TableCell>
                    <TableCell className="text-right text-muted-foreground">{m.fmt(m.anioAnterior)}</TableCell>
                    <TableCell className="text-right">
                      <DeltaPill value={dAnio} />
                    </TableCell>
                  </TableRow>
                );
              })}
            </TableBody>
          </Table>
        </SectionCard>
      </div>
    </div>
  );
}

function DeltaPill({ value }: { value: number }) {
  const neutral = value === 0;
  const positive = value > 0;
  return (
    <span
      className={cn(
        "inline-flex items-center gap-0.5 rounded-full px-1.5 py-0.5 text-xs font-semibold",
        neutral
          ? "bg-muted text-muted-foreground"
          : positive
            ? "bg-emerald-500/10 text-emerald-600 dark:text-emerald-400"
            : "bg-rose-500/10 text-rose-600 dark:text-rose-400",
      )}
    >
      {neutral ? <Minus className="h-3 w-3" /> : positive ? <ArrowUpRight className="h-3 w-3" /> : <ArrowDownRight className="h-3 w-3" />}
      {Math.abs(value)}%
    </span>
  );
}
