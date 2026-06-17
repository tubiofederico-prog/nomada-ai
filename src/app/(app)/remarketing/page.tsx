"use client";

import * as React from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import {
  Megaphone,
  Send,
  MailOpen,
  Target,
  Plus,
  Eye,
  Pencil,
  Pause,
  Play,
  Copy,
  MoreHorizontal,
  Workflow,
  Layers,
} from "lucide-react";
import { PageHeader, SectionCard } from "@/components/shared/page-header";
import { KpiCard } from "@/components/shared/kpi-card";
import { DataTable, type Column } from "@/components/shared/data-table";
import { ChannelBadge } from "@/components/shared/status-badge";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Select } from "@/components/ui/select";
import { Dropdown, DropdownItem, DropdownLabel, DropdownSeparator } from "@/components/ui/dropdown";
import { BarSeries } from "@/components/shared/charts";
import { campanias, CHANNELS, channelColor, type Campania } from "@/lib/data";
import { formatNumber, formatDate, formatCurrency } from "@/lib/utils";

const ESTADO_VARIANT: Record<Campania["estado"], string> = {
  Activa: "success",
  Programada: "info",
  Finalizada: "slate",
  Pausada: "warning",
  Borrador: "secondary",
};
const ESTADOS: Campania["estado"][] = ["Activa", "Programada", "Finalizada", "Pausada", "Borrador"];

// Conversiones por canal (set completo, estable)
const convPorCanal = CHANNELS.map((c) => ({
  canal: c,
  conversiones: campanias.filter((k) => k.canal === c).reduce((a, k) => a + k.conversiones, 0),
  color: channelColor[c],
}));

export default function RemarketingPage() {
  const router = useRouter();
  const [estado, setEstado] = React.useState("Todos");
  const [canal, setCanal] = React.useState("Todos");

  const filtered = React.useMemo(
    () =>
      campanias.filter((c) => {
        if (estado !== "Todos" && c.estado !== estado) return false;
        if (canal !== "Todos" && c.canal !== canal) return false;
        return true;
      }),
    [estado, canal],
  );

  const kpis = React.useMemo(() => {
    const activas = campanias.filter((c) => c.estado === "Activa").length;
    const enviados = campanias.reduce((a, c) => a + c.enviados, 0);
    const abiertos = campanias.reduce((a, c) => a + c.abiertos, 0);
    const conversiones = campanias.reduce((a, c) => a + c.conversiones, 0);
    return {
      activas,
      enviados,
      apertura: enviados ? +((abiertos / enviados) * 100).toFixed(1) : 0,
      conversiones,
    };
  }, []);

  const columns: Column<Campania>[] = [
    {
      key: "nombre",
      header: "Campaña",
      sortable: true,
      accessor: (c) => c.nombre,
      render: (c) => (
        <div className="flex items-center gap-3">
          <div
            className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg text-white"
            style={{ background: channelColor[c.canal] }}
          >
            <Megaphone className="h-4 w-4" />
          </div>
          <div className="min-w-0">
            <p className="truncate font-medium text-foreground">{c.nombre}</p>
            <p className="truncate text-xs text-muted-foreground">{c.segmento}</p>
          </div>
        </div>
      ),
    },
    { key: "canal", header: "Canal", render: (c) => <ChannelBadge channel={c.canal} /> },
    {
      key: "estado",
      header: "Estado",
      sortable: true,
      accessor: (c) => c.estado,
      render: (c) => <Badge variant={ESTADO_VARIANT[c.estado] as never}>{c.estado}</Badge>,
    },
    {
      key: "segmento",
      header: "Segmento",
      render: (c) => <span className="text-sm text-muted-foreground">{c.segmento}</span>,
    },
    {
      key: "enviados",
      header: "Enviados",
      sortable: true,
      accessor: (c) => c.enviados,
      className: "text-right",
      render: (c) => <span className="font-medium tabular-nums">{formatNumber(c.enviados)}</span>,
    },
    {
      key: "apertura",
      header: "Apertura",
      sortable: true,
      accessor: (c) => (c.enviados ? c.abiertos / c.enviados : 0),
      className: "text-right",
      render: (c) => (
        <span className="font-medium tabular-nums text-emerald-600 dark:text-emerald-400">
          {c.enviados ? ((c.abiertos / c.enviados) * 100).toFixed(1) : "0"}%
        </span>
      ),
    },
    {
      key: "clicks",
      header: "Clicks",
      sortable: true,
      accessor: (c) => c.clicks,
      className: "text-right",
      render: (c) => <span className="tabular-nums">{formatNumber(c.clicks)}</span>,
    },
    {
      key: "conversiones",
      header: "Conversiones",
      sortable: true,
      accessor: (c) => c.conversiones,
      className: "text-right",
      render: (c) => <span className="font-semibold tabular-nums">{formatNumber(c.conversiones)}</span>,
    },
    {
      key: "inicio",
      header: "Inicio",
      sortable: true,
      accessor: (c) => c.inicio,
      render: (c) => <span className="text-sm text-muted-foreground">{formatDate(c.inicio)}</span>,
    },
    {
      key: "actions",
      header: "",
      className: "w-12",
      render: (c) => {
        const activa = c.estado === "Activa";
        return (
          <div onClick={(e) => e.stopPropagation()}>
            <Dropdown
              trigger={
                <Button variant="ghost" size="icon-sm">
                  <MoreHorizontal className="h-4 w-4" />
                </Button>
              }
            >
              <DropdownLabel>Acciones</DropdownLabel>
              <DropdownItem onClick={() => router.push(`/remarketing/${c.id}`)}>
                <Eye /> Ver
              </DropdownItem>
              <DropdownItem onClick={() => router.push(`/remarketing/${c.id}`)}>
                <Pencil /> Editar
              </DropdownItem>
              <DropdownItem onClick={() => router.push(`/remarketing/${c.id}`)}>
                {activa ? <Pause /> : <Play />} {activa ? "Pausar" : "Activar"}
              </DropdownItem>
              <DropdownSeparator />
              <DropdownItem onClick={() => router.push("/remarketing/nueva")}>
                <Copy /> Duplicar
              </DropdownItem>
            </Dropdown>
          </div>
        );
      },
    },
  ];

  return (
    <div>
      <PageHeader
        title="Remarketing"
        description="Campañas multicanal, segmentación y automatizaciones para reactivar tu base"
      >
        <Link href="/remarketing/segmentacion">
          <Button variant="outline" size="sm">
            <Layers className="h-4 w-4" /> Segmentación
          </Button>
        </Link>
        <Link href="/remarketing/automatizaciones">
          <Button variant="outline" size="sm">
            <Workflow className="h-4 w-4" /> Automatizaciones
          </Button>
        </Link>
        <Link href="/remarketing/nueva">
          <Button size="sm" variant="gradient">
            <Plus className="h-4 w-4" /> Crear campaña
          </Button>
        </Link>
      </PageHeader>

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <KpiCard label="Campañas activas" value={kpis.activas} delta={9.3} icon={Megaphone} tone="indigo" hint={`de ${campanias.length} totales`} />
        <KpiCard label="Enviados totales" value={formatNumber(kpis.enviados)} delta={14.2} icon={Send} tone="sky" hint="acumulado" />
        <KpiCard label="Apertura promedio" value={`${kpis.apertura}%`} delta={2.7} icon={MailOpen} tone="amber" hint="sobre enviados" />
        <KpiCard label="Conversiones" value={formatNumber(kpis.conversiones)} delta={21.5} icon={Target} tone="emerald" hint="totales generadas" />
      </div>

      <div className="mt-6 grid grid-cols-1 gap-6 lg:grid-cols-3">
        <SectionCard
          title="Conversiones por canal"
          description="Aporte de cada canal de remarketing"
          className="lg:col-span-2"
        >
          <BarSeries
            data={convPorCanal}
            xKey="canal"
            bars={[{ key: "conversiones", name: "Conversiones", color: "var(--chart-1)" }]}
            formatter={(v) => formatNumber(v)}
          />
        </SectionCard>

        <SectionCard title="Resumen" description="Estado de la cartera de campañas">
          <div className="space-y-3">
            {ESTADOS.map((e) => {
              const n = campanias.filter((c) => c.estado === e).length;
              return (
                <div key={e} className="flex items-center justify-between">
                  <Badge variant={ESTADO_VARIANT[e] as never}>{e}</Badge>
                  <span className="text-sm font-semibold tabular-nums">{n}</span>
                </div>
              );
            })}
            <div className="mt-2 flex items-center justify-between border-t border-border pt-3 text-sm">
              <span className="text-muted-foreground">Presupuesto total</span>
              <span className="font-semibold tabular-nums">
                {formatCurrency(campanias.reduce((a, c) => a + c.presupuesto, 0))}
              </span>
            </div>
          </div>
        </SectionCard>
      </div>

      {/* Filtros */}
      <div className="mt-6 rounded-xl border border-border bg-card p-4 shadow-sm">
        <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-4">
          <Select value={estado} onChange={(e) => setEstado(e.target.value)}>
            <option value="Todos">Todos los estados</option>
            {ESTADOS.map((s) => (
              <option key={s} value={s}>{s}</option>
            ))}
          </Select>
          <Select value={canal} onChange={(e) => setCanal(e.target.value)}>
            <option value="Todos">Todos los canales</option>
            {CHANNELS.map((c) => (
              <option key={c} value={c}>{c}</option>
            ))}
          </Select>
          <div className="flex items-center text-xs text-muted-foreground sm:col-span-2 lg:justify-end">
            <span>
              Mostrando <span className="font-semibold text-foreground">{filtered.length}</span> de {campanias.length} campañas
            </span>
            <button
              onClick={() => {
                setEstado("Todos");
                setCanal("Todos");
              }}
              className="ml-3 font-medium text-primary hover:underline"
            >
              Limpiar
            </button>
          </div>
        </div>
      </div>

      <div className="mt-4">
        <DataTable
          columns={columns}
          data={filtered}
          pageSize={12}
          onRowClick={(c) => router.push(`/remarketing/${c.id}`)}
          emptyMessage="No hay campañas con esos filtros"
        />
      </div>
    </div>
  );
}
