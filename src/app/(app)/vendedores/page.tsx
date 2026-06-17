"use client";

import Link from "next/link";
import {
  Users,
  TrendingUp,
  ShoppingCart,
  DollarSign,
  Star,
  Clock,
  ArrowRight,
  UserPlus,
} from "lucide-react";
import { PageHeader, SectionCard } from "@/components/shared/page-header";
import { KpiCard } from "@/components/shared/kpi-card";
import { BarSeries } from "@/components/shared/charts";
import { Button } from "@/components/ui/button";
import { Avatar } from "@/components/ui/avatar";
import { Badge } from "@/components/ui/badge";
import { vendedores } from "@/lib/data";
import { formatCurrency, formatCompact } from "@/lib/utils";

const estadoVariant: Record<string, "success" | "warning" | "slate"> = {
  Activo: "success",
  Ausente: "warning",
  Offline: "slate",
};

const maxConv = Math.max(...vendedores.map((v) => v.conversion));
const maxVentas = Math.max(...vendedores.map((v) => v.ventasMes));
const maxIngresos = Math.max(...vendedores.map((v) => v.ingresosMes));

export default function VendedoresPage() {
  const totalVend = vendedores.length;
  const convProm = +(vendedores.reduce((a, v) => a + v.conversion, 0) / totalVend).toFixed(1);
  const ventasTot = vendedores.reduce((a, v) => a + v.ventasMes, 0);
  const ingresosTot = vendedores.reduce((a, v) => a + v.ingresosMes, 0);

  const chartData = [...vendedores]
    .sort((a, b) => b.conversion - a.conversion)
    .map((v) => ({ nombre: v.nombre.split(" ")[0], conversion: v.conversion }));

  return (
    <div>
      <PageHeader title="Vendedores" description="Equipo de asesores comerciales y su rendimiento">
        <Button size="sm" variant="gradient">
          <UserPlus className="h-4 w-4" /> Invitar asesor
        </Button>
      </PageHeader>

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <KpiCard label="Asesores" value={totalVend} icon={Users} tone="indigo" hint="en el equipo" />
        <KpiCard label="Conversión promedio" value={`${convProm}%`} delta={2.8} icon={TrendingUp} tone="amber" hint="del equipo" />
        <KpiCard label="Ventas del mes" value={ventasTot} delta={14.2} icon={ShoppingCart} tone="emerald" hint="cerradas" />
        <KpiCard label="Ingresos del mes" value={formatCurrency(ingresosTot)} delta={19.6} icon={DollarSign} tone="violet" hint="facturado" />
      </div>

      <div className="mt-6 grid grid-cols-1 gap-5 md:grid-cols-2 xl:grid-cols-3">
        {vendedores.map((v) => (
          <Link
            key={v.id}
            href={`/vendedores/${v.id}`}
            className="group rounded-xl border border-border bg-card p-5 shadow-sm transition-all hover:-translate-y-0.5 hover:shadow-md"
          >
            <div className="flex items-start gap-3">
              <Avatar name={v.nombre} color={v.avatarColor} className="h-12 w-12" />
              <div className="min-w-0 flex-1">
                <div className="flex items-center justify-between gap-2">
                  <p className="truncate font-semibold">{v.nombre}</p>
                  <Badge variant={estadoVariant[v.estado]}>{v.estado}</Badge>
                </div>
                <p className="text-xs text-muted-foreground">{v.rol}</p>
                <div className="mt-1 flex items-center gap-0.5">
                  {Array.from({ length: 5 }).map((_, i) => (
                    <Star
                      key={i}
                      className={`h-3.5 w-3.5 ${i < Math.round(v.rating) ? "fill-amber-400 text-amber-400" : "text-muted-foreground/30"}`}
                    />
                  ))}
                  <span className="ml-1 text-xs font-medium text-muted-foreground">{v.rating}</span>
                </div>
              </div>
            </div>

            <div className="mt-4 space-y-3">
              <Metric label="Leads asignados" value={formatCompact(v.leadsAsignados)} pct={(v.leadsAsignados / 420) * 100} bar="bg-indigo-500" />
              <Metric label="Conversión" value={`${v.conversion}%`} pct={(v.conversion / maxConv) * 100} bar="bg-amber-500" />
              <Metric label="Ventas del mes" value={String(v.ventasMes)} pct={(v.ventasMes / maxVentas) * 100} bar="bg-emerald-500" />
              <Metric label="Ingresos del mes" value={formatCurrency(v.ingresosMes)} pct={(v.ingresosMes / maxIngresos) * 100} bar="bg-violet-500" />
            </div>

            <div className="mt-4 flex items-center justify-between border-t border-border pt-3 text-xs text-muted-foreground">
              <span className="flex items-center gap-1"><Clock className="h-3.5 w-3.5" /> {v.tiempoRespuesta} resp.</span>
              <span className="flex items-center gap-1 font-medium text-primary group-hover:underline">
                Ver perfil <ArrowRight className="h-3.5 w-3.5" />
              </span>
            </div>
          </Link>
        ))}
      </div>

      <div className="mt-6">
        <SectionCard title="Comparativa de conversión" description="Tasa de conversión por asesor">
          <BarSeries
            data={chartData}
            xKey="nombre"
            bars={[{ key: "conversion", name: "Conversión", color: "var(--chart-1)" }]}
            formatter={(v) => `${v}%`}
          />
        </SectionCard>
      </div>
    </div>
  );
}

function Metric({ label, value, pct, bar }: { label: string; value: string; pct: number; bar: string }) {
  return (
    <div>
      <div className="mb-1 flex items-center justify-between text-xs">
        <span className="text-muted-foreground">{label}</span>
        <span className="font-semibold text-foreground">{value}</span>
      </div>
      <div className="h-1.5 w-full overflow-hidden rounded-full bg-muted">
        <div className={`h-full rounded-full ${bar}`} style={{ width: `${Math.min(100, pct)}%` }} />
      </div>
    </div>
  );
}
