"use client";

import * as React from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  Package,
  MapPin,
  Hotel as HotelIcon,
  CheckCircle2,
  Plus,
  LayoutGrid,
  Table as TableIcon,
  Download,
  ArrowRight,
} from "lucide-react";
import { PageHeader } from "@/components/shared/page-header";
import { KpiCard } from "@/components/shared/kpi-card";
import { DataTable, type Column } from "@/components/shared/data-table";
import { Button } from "@/components/ui/button";
import { Select } from "@/components/ui/select";
import { Badge } from "@/components/ui/badge";
import { paquetes, destinos, hoteles } from "@/lib/data";
import { paqueteEstadoVariant, destinoDe, OPERADORES_LIST } from "@/lib/productos";
import { formatCurrency, formatNumber } from "@/lib/utils";
import type { Paquete } from "@/lib/data";

const ESTADOS = ["Activo", "Borrador", "Agotado"];

export default function ProductosPage() {
  const router = useRouter();
  const [view, setView] = React.useState<"grid" | "table">("grid");
  const [destino, setDestino] = React.useState("Todos");
  const [estado, setEstado] = React.useState("Todos");
  const [operador, setOperador] = React.useState("Todos");

  const filtered = React.useMemo(() => {
    return paquetes.filter((p) => {
      if (destino !== "Todos" && p.destino !== destino) return false;
      if (estado !== "Todos" && p.estado !== estado) return false;
      if (operador !== "Todos" && p.operador !== operador) return false;
      return true;
    });
  }, [destino, estado, operador]);

  const kpis = React.useMemo(
    () => ({
      paquetes: paquetes.length,
      destinos: destinos.length,
      hoteles: hoteles.length,
      activos: paquetes.filter((p) => p.estado === "Activo").length,
    }),
    [],
  );

  const columns: Column<Paquete>[] = [
    {
      key: "nombre",
      header: "Paquete",
      sortable: true,
      accessor: (p) => p.nombre,
      render: (p) => {
        const d = destinoDe(p.destinoId);
        return (
          <div className="flex items-center gap-3">
            <div className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-gradient-to-br ${d?.imagen ?? "from-slate-400 to-slate-600"} text-base`}>
              {d?.emoji ?? "🌍"}
            </div>
            <div className="min-w-0">
              <p className="truncate font-medium text-foreground">{p.nombre}</p>
              <p className="truncate text-xs text-muted-foreground">{p.hotel}</p>
            </div>
          </div>
        );
      },
    },
    { key: "destino", header: "Destino", sortable: true, accessor: (p) => p.destino, render: (p) => <span className="text-sm">{p.destino}</span> },
    { key: "noches", header: "Noches", sortable: true, accessor: (p) => p.noches, className: "text-center", render: (p) => <span className="tabular-nums">{p.noches}</span> },
    {
      key: "precioBase",
      header: "Precio base",
      sortable: true,
      accessor: (p) => p.precioBase,
      className: "text-right",
      render: (p) => <span className="font-medium tabular-nums">{formatCurrency(p.precioBase)}</span>,
    },
    { key: "operador", header: "Operador", sortable: true, accessor: (p) => p.operador, render: (p) => <Badge variant="slate">{p.operador}</Badge> },
    {
      key: "estado",
      header: "Estado",
      sortable: true,
      accessor: (p) => p.estado,
      render: (p) => <Badge variant={paqueteEstadoVariant(p.estado)}>{p.estado}</Badge>,
    },
    { key: "vendidos", header: "Vendidos", sortable: true, accessor: (p) => p.vendidos, className: "text-right", render: (p) => <span className="tabular-nums">{formatNumber(p.vendidos)}</span> },
  ];

  return (
    <div>
      <PageHeader title="Productos Turísticos" description="Catálogo de paquetes, destinos y hoteles · 2026">
        <Button variant="outline" size="sm">
          <Download className="h-4 w-4" /> Exportar
        </Button>
        <Link href="/productos/paquetes">
          <Button size="sm" variant="gradient">
            <Plus className="h-4 w-4" /> Nuevo paquete
          </Button>
        </Link>
      </PageHeader>

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <KpiCard label="Paquetes totales" value={formatNumber(kpis.paquetes)} delta={9.2} icon={Package} tone="indigo" hint="en catálogo" />
        <KpiCard label="Destinos" value={kpis.destinos} delta={4.1} icon={MapPin} tone="sky" hint="activos" />
        <KpiCard label="Hoteles" value={kpis.hoteles} delta={6.8} icon={HotelIcon} tone="violet" hint="con convenio" />
        <KpiCard label="Paquetes activos" value={kpis.activos} delta={12.5} icon={CheckCircle2} tone="emerald" hint={`${Math.round((kpis.activos / kpis.paquetes) * 100)}% del total`} />
      </div>

      {/* Filtros + toggle */}
      <div className="mt-6 flex flex-wrap items-center gap-3">
        <Select value={destino} onChange={(e) => setDestino(e.target.value)} className="w-auto min-w-[150px]">
          <option value="Todos">Todos los destinos</option>
          {destinos.map((d) => (
            <option key={d.id} value={d.nombre}>{d.nombre}</option>
          ))}
        </Select>
        <Select value={estado} onChange={(e) => setEstado(e.target.value)} className="w-auto min-w-[140px]">
          <option value="Todos">Todos los estados</option>
          {ESTADOS.map((s) => (
            <option key={s} value={s}>{s}</option>
          ))}
        </Select>
        <Select value={operador} onChange={(e) => setOperador(e.target.value)} className="w-auto min-w-[150px]">
          <option value="Todos">Todos los operadores</option>
          {OPERADORES_LIST.map((o) => (
            <option key={o} value={o}>{o}</option>
          ))}
        </Select>
        <div className="ml-auto flex items-center gap-2">
          <span className="text-sm text-muted-foreground">{formatNumber(filtered.length)} resultados</span>
          <div className="flex overflow-hidden rounded-lg border border-border">
            <button
              onClick={() => setView("grid")}
              className={`flex items-center gap-1.5 px-3 py-1.5 text-sm transition-colors ${view === "grid" ? "bg-primary text-primary-foreground" : "bg-card text-muted-foreground hover:text-foreground"}`}
            >
              <LayoutGrid className="h-4 w-4" /> Grid
            </button>
            <button
              onClick={() => setView("table")}
              className={`flex items-center gap-1.5 px-3 py-1.5 text-sm transition-colors ${view === "table" ? "bg-primary text-primary-foreground" : "bg-card text-muted-foreground hover:text-foreground"}`}
            >
              <TableIcon className="h-4 w-4" /> Tabla
            </button>
          </div>
        </div>
      </div>

      <div className="mt-4">
        {view === "table" ? (
          <DataTable columns={columns} data={filtered} pageSize={12} onRowClick={(p) => router.push(`/productos/paquetes/${p.id}`)} emptyMessage="No hay paquetes con esos filtros" />
        ) : (
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
            {filtered.slice(0, 24).map((p) => {
              const d = destinoDe(p.destinoId);
              return (
                <Link key={p.id} href={`/productos/paquetes/${p.id}`} className="group">
                  <div className="flex h-full flex-col overflow-hidden rounded-xl border border-border bg-card shadow-sm transition-all hover:-translate-y-0.5 hover:shadow-md">
                    <div className={`relative flex h-28 items-center justify-center bg-gradient-to-br ${d?.imagen ?? "from-slate-400 to-slate-600"}`}>
                      <span className="text-4xl drop-shadow">{d?.emoji ?? "🌍"}</span>
                      <Badge variant={paqueteEstadoVariant(p.estado)} className="absolute right-2 top-2 shadow">{p.estado}</Badge>
                      <Badge variant="slate" className="absolute left-2 top-2 bg-black/30 text-white backdrop-blur-sm">{p.noches} noches</Badge>
                    </div>
                    <div className="flex flex-1 flex-col p-4">
                      <p className="line-clamp-2 text-sm font-semibold leading-snug group-hover:text-primary">{p.nombre}</p>
                      <p className="mt-1 flex items-center gap-1 text-xs text-muted-foreground">
                        <MapPin className="h-3 w-3" /> {p.destino}
                      </p>
                      <div className="mt-auto pt-3">
                        <p className="text-[11px] text-muted-foreground">desde</p>
                        <p className="text-lg font-bold text-foreground">{formatCurrency(p.precioBase)}</p>
                        <div className="mt-2 flex items-center justify-between border-t border-border pt-2 text-xs text-muted-foreground">
                          <span>{p.operador}</span>
                          <span className="font-medium text-foreground">{formatNumber(p.vendidos)} vendidos</span>
                        </div>
                      </div>
                    </div>
                  </div>
                </Link>
              );
            })}
            {filtered.length === 0 && (
              <div className="col-span-full rounded-xl border border-dashed border-border bg-card/50 px-6 py-14 text-center text-sm text-muted-foreground">
                No hay paquetes con esos filtros.
              </div>
            )}
            {filtered.length > 24 && (
              <Link href="/productos/paquetes" className="col-span-full">
                <Button variant="outline" className="w-full">
                  Ver los {formatNumber(filtered.length)} paquetes <ArrowRight className="h-4 w-4" />
                </Button>
              </Link>
            )}
          </div>
        )}
      </div>
    </div>
  );
}
