"use client";

import * as React from "react";
import { useParams, useRouter } from "next/navigation";
import Link from "next/link";
import {
  ArrowLeft,
  Users,
  TrendingUp,
  ShoppingCart,
  DollarSign,
  Star,
  Clock,
  MessageCircle,
  UserX,
} from "lucide-react";
import { PageHeader, SectionCard } from "@/components/shared/page-header";
import { KpiCard } from "@/components/shared/kpi-card";
import { LineSeries, DonutChart } from "@/components/shared/charts";
import { DataTable, type Column } from "@/components/shared/data-table";
import { StatusBadge } from "@/components/shared/status-badge";
import { EmptyState } from "@/components/shared/empty-state";
import { Button } from "@/components/ui/button";
import { Avatar } from "@/components/ui/avatar";
import { Badge } from "@/components/ui/badge";
import {
  vendedores,
  leads,
  serieMensual,
  CHANNELS,
  channelColor,
  type Lead,
} from "@/lib/data";
import { formatCurrency, formatCompact, formatDate } from "@/lib/utils";

const estadoVariant: Record<string, "success" | "warning" | "slate"> = {
  Activo: "success",
  Ausente: "warning",
  Offline: "slate",
};

export default function VendedorDetailPage() {
  const params = useParams();
  const router = useRouter();
  const id = String(params.id);
  const vendedor = vendedores.find((v) => v.id === id);

  if (!vendedor) {
    return (
      <div>
        <PageHeader title="Asesor no encontrado" description="El vendedor solicitado no existe" />
        <EmptyState
          icon={UserX}
          title="No encontramos este asesor"
          description="Puede que el identificador sea incorrecto."
          action={
            <Link href="/vendedores">
              <Button variant="gradient" size="sm">
                <ArrowLeft className="h-4 w-4" /> Volver a vendedores
              </Button>
            </Link>
          }
        />
      </div>
    );
  }

  const misLeads = leads.filter((l) => l.vendedorId === vendedor.id);

  // Serie mensual escalada al rendimiento del vendedor
  const factor = vendedor.conversion / 30;
  const serie = serieMensual().map((m) => ({
    mes: m.mes,
    ventas: Math.round(m.ventas * factor),
    ingresos: Math.round(m.ingresos * factor),
  }));

  const porCanal = CHANNELS.map((c) => ({
    name: c,
    value: misLeads.filter((l) => l.canal === c).length,
    color: channelColor[c],
  })).filter((c) => c.value > 0);

  const columns: Column<Lead>[] = [
    {
      key: "nombre",
      header: "Lead",
      sortable: true,
      accessor: (l) => l.nombre,
      render: (l) => (
        <div className="flex items-center gap-2">
          <Avatar name={l.nombre} className="h-7 w-7 text-[10px]" />
          <span className="font-medium">{l.nombre}</span>
        </div>
      ),
    },
    { key: "destino", header: "Destino", sortable: true, accessor: (l) => l.destino, render: (l) => l.destino },
    { key: "estado", header: "Estado", sortable: true, accessor: (l) => l.estado, render: (l) => <StatusBadge status={l.estado} /> },
    {
      key: "presupuesto",
      header: "Presupuesto",
      sortable: true,
      accessor: (l) => l.presupuesto,
      className: "text-right",
      render: (l) => <span className="font-medium tabular-nums">{formatCurrency(l.presupuesto)}</span>,
    },
    { key: "fecha", header: "Ingreso", sortable: true, accessor: (l) => l.fecha, render: (l) => <span className="text-muted-foreground">{formatDate(l.fecha)}</span> },
  ];

  return (
    <div>
      <PageHeader title={vendedor.nombre} description={vendedor.rol}>
        <Button variant="outline" size="sm" onClick={() => router.push("/vendedores")}>
          <ArrowLeft className="h-4 w-4" /> Volver
        </Button>
        <Button variant="gradient" size="sm">
          <MessageCircle className="h-4 w-4" /> Mensaje
        </Button>
      </PageHeader>

      {/* Header card */}
      <div className="mb-6 rounded-xl border border-border bg-card p-6 shadow-sm">
        <div className="flex flex-col gap-4 sm:flex-row sm:items-center">
          <Avatar name={vendedor.nombre} color={vendedor.avatarColor} className="h-16 w-16 text-lg" />
          <div className="flex-1">
            <div className="flex flex-wrap items-center gap-2">
              <h2 className="text-xl font-bold tracking-tight">{vendedor.nombre}</h2>
              <Badge variant={estadoVariant[vendedor.estado]}>{vendedor.estado}</Badge>
            </div>
            <p className="text-sm text-muted-foreground">{vendedor.rol} · {vendedor.email}</p>
            <div className="mt-1 flex items-center gap-0.5">
              {Array.from({ length: 5 }).map((_, i) => (
                <Star key={i} className={`h-4 w-4 ${i < Math.round(vendedor.rating) ? "fill-amber-400 text-amber-400" : "text-muted-foreground/30"}`} />
              ))}
              <span className="ml-1 text-sm font-medium">{vendedor.rating}</span>
            </div>
          </div>
          <div className="flex items-center gap-2 rounded-lg bg-muted/50 px-4 py-2 text-sm">
            <Clock className="h-4 w-4 text-muted-foreground" />
            <span className="text-muted-foreground">Tiempo de respuesta</span>
            <span className="font-semibold">{vendedor.tiempoRespuesta}</span>
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <KpiCard label="Leads asignados" value={formatCompact(vendedor.leadsAsignados)} icon={Users} tone="indigo" hint="histórico" />
        <KpiCard label="Conversión" value={`${vendedor.conversion}%`} delta={2.4} icon={TrendingUp} tone="amber" />
        <KpiCard label="Ventas del mes" value={vendedor.ventasMes} delta={11.3} icon={ShoppingCart} tone="emerald" />
        <KpiCard label="Ingresos del mes" value={formatCurrency(vendedor.ingresosMes)} delta={16.8} icon={DollarSign} tone="violet" />
      </div>

      <div className="mt-4 grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <KpiCard label="Rating" value={vendedor.rating} icon={Star} tone="amber" hint="de 5.0" />
        <KpiCard label="Tiempo respuesta" value={vendedor.tiempoRespuesta} icon={Clock} tone="sky" hint="promedio" />
        <KpiCard label="Leads activos" value={misLeads.filter((l) => l.estado !== "Ganado" && l.estado !== "Perdido").length} icon={Users} tone="indigo" />
        <KpiCard label="Ganados (muestra)" value={misLeads.filter((l) => l.estado === "Ganado").length} icon={TrendingUp} tone="emerald" />
      </div>

      <div className="mt-6 grid grid-cols-1 gap-6 lg:grid-cols-3">
        <SectionCard title="Rendimiento mensual" description="Ventas e ingresos · últimos 12 meses" className="lg:col-span-2">
          <LineSeries
            data={serie}
            xKey="mes"
            lines={[
              { key: "ventas", name: "Ventas", color: "var(--chart-3)" },
              { key: "ingresos", name: "Ingresos", color: "var(--chart-1)" },
            ]}
          />
        </SectionCard>

        <SectionCard title="Leads por canal" description="Origen de sus prospectos">
          {porCanal.length === 0 ? (
            <EmptyState icon={Users} title="Sin datos" description="No hay leads en la muestra para este asesor." />
          ) : (
            <>
              <DonutChart data={porCanal} formatter={(v) => `${v} leads`} />
              <div className="mt-4 space-y-2">
                {porCanal.map((c) => (
                  <div key={c.name} className="flex items-center gap-2 text-sm">
                    <span className="h-2.5 w-2.5 rounded-full" style={{ background: c.color }} />
                    <span className="flex-1 text-muted-foreground">{c.name}</span>
                    <span className="font-medium">{c.value}</span>
                  </div>
                ))}
              </div>
            </>
          )}
        </SectionCard>
      </div>

      <div className="mt-6">
        <SectionCard
          title="Leads asignados"
          description={`${misLeads.length.toLocaleString("es-AR")} leads bajo su gestión`}
        >
          <DataTable
            columns={columns}
            data={misLeads}
            pageSize={10}
            onRowClick={(l) => router.push(`/leads/${l.id}`)}
            emptyMessage="Este asesor no tiene leads asignados"
          />
        </SectionCard>
      </div>
    </div>
  );
}
