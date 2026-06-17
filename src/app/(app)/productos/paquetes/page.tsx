"use client";

import * as React from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  Package,
  CheckCircle2,
  DollarSign,
  ShoppingBag,
  Plus,
  Download,
} from "lucide-react";
import { PageHeader } from "@/components/shared/page-header";
import { KpiCard } from "@/components/shared/kpi-card";
import { DataTable, type Column } from "@/components/shared/data-table";
import { Button } from "@/components/ui/button";
import { Select } from "@/components/ui/select";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Badge } from "@/components/ui/badge";
import { Dialog, DialogHeader, DialogTitle, DialogBody, DialogFooter } from "@/components/ui/dialog";
import { paquetes, destinos, hoteles } from "@/lib/data";
import { paqueteEstadoVariant, destinoDe, OPERADORES_LIST } from "@/lib/productos";
import { formatCurrency, formatNumber, formatDate } from "@/lib/utils";
import type { Paquete } from "@/lib/data";

const ESTADOS = ["Activo", "Borrador", "Agotado"];

export default function PaquetesPage() {
  const router = useRouter();
  const [destino, setDestino] = React.useState("Todos");
  const [estado, setEstado] = React.useState("Todos");
  const [operador, setOperador] = React.useState("Todos");
  const [nuevo, setNuevo] = React.useState(false);

  const filtered = React.useMemo(() => {
    return paquetes.filter((p) => {
      if (destino !== "Todos" && p.destino !== destino) return false;
      if (estado !== "Todos" && p.estado !== estado) return false;
      if (operador !== "Todos" && p.operador !== operador) return false;
      return true;
    });
  }, [destino, estado, operador]);

  const kpis = React.useMemo(() => {
    const activos = paquetes.filter((p) => p.estado === "Activo").length;
    const precio = paquetes.reduce((a, p) => a + p.precioBase, 0) / paquetes.length;
    const vendidos = paquetes.reduce((a, p) => a + p.vendidos, 0);
    return { total: paquetes.length, activos, precio: Math.round(precio), vendidos };
  }, []);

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
            <p className="min-w-0 truncate font-medium text-foreground">{p.nombre}</p>
          </div>
        );
      },
    },
    { key: "destino", header: "Destino", sortable: true, accessor: (p) => p.destino, render: (p) => <span className="text-sm">{p.destino}</span> },
    { key: "hotel", header: "Hotel", render: (p) => <span className="text-sm text-muted-foreground">{p.hotel}</span> },
    { key: "noches", header: "Noches", sortable: true, accessor: (p) => p.noches, className: "text-center", render: (p) => <span className="tabular-nums">{p.noches}</span> },
    { key: "salida", header: "Salida", sortable: true, accessor: (p) => p.salida, render: (p) => <span className="text-sm text-muted-foreground">{formatDate(p.salida)}</span> },
    {
      key: "precioBase",
      header: "Precio base",
      sortable: true,
      accessor: (p) => p.precioBase,
      className: "text-right",
      render: (p) => <span className="font-medium tabular-nums">{formatCurrency(p.precioBase)}</span>,
    },
    { key: "estado", header: "Estado", sortable: true, accessor: (p) => p.estado, render: (p) => <Badge variant={paqueteEstadoVariant(p.estado)}>{p.estado}</Badge> },
    { key: "operador", header: "Operador", sortable: true, accessor: (p) => p.operador, render: (p) => <Badge variant="slate">{p.operador}</Badge> },
    { key: "vendidos", header: "Vendidos", sortable: true, accessor: (p) => p.vendidos, className: "text-right", render: (p) => <span className="tabular-nums">{formatNumber(p.vendidos)}</span> },
  ];

  return (
    <div>
      <PageHeader title="Paquetes" description="Listado completo de paquetes turísticos del catálogo">
        <Button variant="outline" size="sm">
          <Download className="h-4 w-4" /> Exportar
        </Button>
        <Button size="sm" variant="gradient" onClick={() => setNuevo(true)}>
          <Plus className="h-4 w-4" /> Nuevo paquete
        </Button>
      </PageHeader>

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <KpiCard label="Paquetes" value={formatNumber(kpis.total)} delta={9.2} icon={Package} tone="indigo" />
        <KpiCard label="Activos" value={kpis.activos} delta={12.5} icon={CheckCircle2} tone="emerald" hint={`${Math.round((kpis.activos / kpis.total) * 100)}% del total`} />
        <KpiCard label="Precio base medio" value={formatCurrency(kpis.precio)} delta={4.6} icon={DollarSign} tone="violet" />
        <KpiCard label="Unidades vendidas" value={formatNumber(kpis.vendidos)} delta={18.3} icon={ShoppingBag} tone="sky" hint="acumulado" />
      </div>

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
        <span className="ml-auto text-sm text-muted-foreground">{formatNumber(filtered.length)} paquetes</span>
      </div>

      <div className="mt-4">
        <DataTable columns={columns} data={filtered} pageSize={14} onRowClick={(p) => router.push(`/productos/paquetes/${p.id}`)} emptyMessage="No hay paquetes con esos filtros" />
      </div>

      <Dialog open={nuevo} onClose={() => setNuevo(false)} size="lg">
        <DialogHeader>
          <DialogTitle>Nuevo paquete</DialogTitle>
        </DialogHeader>
        <DialogBody>
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <div className="space-y-1.5 sm:col-span-2">
              <Label htmlFor="p-nombre">Nombre del paquete</Label>
              <Input id="p-nombre" placeholder="Ej. Cancún 7 noches Premium" />
            </div>
            <div className="space-y-1.5">
              <Label htmlFor="p-destino">Destino</Label>
              <Select id="p-destino">
                {destinos.map((d) => (
                  <option key={d.id} value={d.id}>{d.nombre}</option>
                ))}
              </Select>
            </div>
            <div className="space-y-1.5">
              <Label htmlFor="p-hotel">Hotel</Label>
              <Select id="p-hotel">
                {hoteles.slice(0, 50).map((h) => (
                  <option key={h.id} value={h.id}>{h.nombre}</option>
                ))}
              </Select>
            </div>
            <div className="space-y-1.5">
              <Label htmlFor="p-noches">Noches</Label>
              <Input id="p-noches" type="number" placeholder="7" />
            </div>
            <div className="space-y-1.5">
              <Label htmlFor="p-precio">Precio base (USD)</Label>
              <Input id="p-precio" type="number" placeholder="1500" />
            </div>
            <div className="space-y-1.5">
              <Label htmlFor="p-operador">Operador</Label>
              <Select id="p-operador">
                {OPERADORES_LIST.map((o) => (
                  <option key={o} value={o}>{o}</option>
                ))}
              </Select>
            </div>
            <div className="space-y-1.5">
              <Label htmlFor="p-estado">Estado</Label>
              <Select id="p-estado">
                {ESTADOS.map((s) => (
                  <option key={s} value={s}>{s}</option>
                ))}
              </Select>
            </div>
          </div>
        </DialogBody>
        <DialogFooter>
          <Button variant="outline" onClick={() => setNuevo(false)}>Cancelar</Button>
          <Button variant="gradient" onClick={() => setNuevo(false)}>Crear paquete</Button>
        </DialogFooter>
      </Dialog>
    </div>
  );
}
