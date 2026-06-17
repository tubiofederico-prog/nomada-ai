"use client";

import * as React from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import {
  Users,
  Sparkles,
  Trophy,
  Plus,
  Download,
  Eye,
  Pencil,
  RefreshCw,
  UserPlus,
  Search,
  MoreHorizontal,
} from "lucide-react";
import { PageHeader } from "@/components/shared/page-header";
import { KpiCard } from "@/components/shared/kpi-card";
import { DataTable, type Column } from "@/components/shared/data-table";
import { StatusBadge, ChannelBadge } from "@/components/shared/status-badge";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Select } from "@/components/ui/select";
import { Avatar } from "@/components/ui/avatar";
import { Dropdown, DropdownItem, DropdownLabel, DropdownSeparator } from "@/components/ui/dropdown";
import {
  leads,
  vendedores,
  LEAD_STATUSES,
  CHANNELS,
  topDestinos,
  type Lead,
} from "@/lib/data";
import { formatCurrency, formatCompact, formatDate } from "@/lib/utils";

const destinosTop = topDestinos(12);

export default function LeadsPage() {
  const router = useRouter();
  const [estado, setEstado] = React.useState("Todos");
  const [canal, setCanal] = React.useState("Todos");
  const [destino, setDestino] = React.useState("Todos");
  const [vendedor, setVendedor] = React.useState("Todos");
  const [search, setSearch] = React.useState("");

  const filtered = React.useMemo(() => {
    const q = search.trim().toLowerCase();
    return leads.filter((l) => {
      if (estado !== "Todos" && l.estado !== estado) return false;
      if (canal !== "Todos" && l.canal !== canal) return false;
      if (destino !== "Todos" && l.destino !== destino) return false;
      if (vendedor !== "Todos" && l.vendedorId !== vendedor) return false;
      if (q && !l.nombre.toLowerCase().includes(q) && !l.email.toLowerCase().includes(q)) return false;
      return true;
    });
  }, [estado, canal, destino, vendedor, search]);

  const kpis = React.useMemo(() => {
    const ganados = leads.filter((l) => l.estado === "Ganado").length;
    const calificados = leads.filter((l) => l.estado === "Calificado").length;
    const hoy = leads.filter((l) => {
      const d = new Date(l.fecha);
      const base = new Date("2026-06-16T10:00:00");
      return d.getFullYear() === base.getFullYear() && d.getMonth() === base.getMonth() && d.getDate() === base.getDate();
    }).length;
    return {
      total: leads.length,
      hoy,
      calificados,
      ganados,
      conversion: +((ganados / leads.length) * 100).toFixed(1),
    };
  }, []);

  const columns: Column<Lead>[] = [
    {
      key: "nombre",
      header: "Lead",
      sortable: true,
      accessor: (l) => l.nombre,
      render: (l) => (
        <div className="flex items-center gap-3">
          <Avatar name={l.nombre} className="h-9 w-9" />
          <div className="min-w-0">
            <p className="truncate font-medium text-foreground">{l.nombre}</p>
            <p className="truncate text-xs text-muted-foreground">{l.email}</p>
          </div>
        </div>
      ),
    },
    {
      key: "telefono",
      header: "Teléfono",
      render: (l) => <span className="text-sm text-muted-foreground">{l.telefono}</span>,
    },
    {
      key: "destino",
      header: "Destino",
      sortable: true,
      accessor: (l) => l.destino,
      render: (l) => <span className="text-sm">{l.destino}</span>,
    },
    {
      key: "presupuesto",
      header: "Presupuesto",
      sortable: true,
      accessor: (l) => l.presupuesto,
      className: "text-right",
      render: (l) => <span className="font-medium tabular-nums">{formatCurrency(l.presupuesto)}</span>,
    },
    {
      key: "estado",
      header: "Estado",
      sortable: true,
      accessor: (l) => l.estado,
      render: (l) => <StatusBadge status={l.estado} />,
    },
    {
      key: "canal",
      header: "Canal",
      render: (l) => <ChannelBadge channel={l.canal} />,
    },
    {
      key: "vendedor",
      header: "Vendedor",
      render: (l) => (
        <div className="flex items-center gap-2">
          <Avatar name={l.vendedor} className="h-6 w-6 text-[10px]" />
          <span className="truncate text-sm text-muted-foreground">{l.vendedor}</span>
        </div>
      ),
    },
    {
      key: "fecha",
      header: "Ingreso",
      sortable: true,
      accessor: (l) => l.fecha,
      render: (l) => <span className="text-sm text-muted-foreground">{formatDate(l.fecha)}</span>,
    },
    {
      key: "actions",
      header: "",
      className: "w-12",
      render: (l) => (
        <div onClick={(e) => e.stopPropagation()}>
          <Dropdown
            trigger={
              <Button variant="ghost" size="icon-sm">
                <MoreHorizontal className="h-4 w-4" />
              </Button>
            }
          >
            <DropdownLabel>Acciones</DropdownLabel>
            <DropdownItem onClick={() => router.push(`/leads/${l.id}`)}>
              <Eye /> Ver detalle
            </DropdownItem>
            <DropdownItem onClick={() => router.push(`/leads/${l.id}`)}>
              <Pencil /> Editar
            </DropdownItem>
            <DropdownSeparator />
            <DropdownItem onClick={() => router.push(`/pipeline`)}>
              <RefreshCw /> Cambiar estado
            </DropdownItem>
            <DropdownItem onClick={() => router.push(`/vendedores`)}>
              <UserPlus /> Asignar vendedor
            </DropdownItem>
          </Dropdown>
        </div>
      ),
    },
  ];

  return (
    <div>
      <PageHeader
        title="Leads"
        description="Base completa de prospectos captados por todos los canales"
      >
        <Button variant="outline" size="sm">
          <Download className="h-4 w-4" /> Exportar
        </Button>
        <Link href="/leads/nuevo">
          <Button size="sm" variant="gradient">
            <Plus className="h-4 w-4" /> Nuevo lead
          </Button>
        </Link>
      </PageHeader>

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <KpiCard label="Leads totales" value={formatCompact(kpis.total)} delta={12.4} icon={Users} tone="indigo" hint="acumulado" />
        <KpiCard label="Nuevos hoy" value={kpis.hoy} delta={6.2} icon={Sparkles} tone="sky" hint="últimas 24 h" />
        <KpiCard label="Calificados" value={formatCompact(kpis.calificados)} delta={4.1} icon={UserPlus} tone="amber" hint="listos para venta" />
        <KpiCard label="Ganados" value={formatCompact(kpis.ganados)} delta={18.7} icon={Trophy} tone="emerald" hint={`${kpis.conversion}% conversión`} />
      </div>

      {/* Filter bar */}
      <div className="mt-6 rounded-xl border border-border bg-card p-4 shadow-sm">
        <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-6">
          <div className="relative lg:col-span-2">
            <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
            <Input
              placeholder="Buscar por nombre o email…"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              className="pl-9"
            />
          </div>
          <Select value={estado} onChange={(e) => setEstado(e.target.value)}>
            <option value="Todos">Todos los estados</option>
            {LEAD_STATUSES.map((s) => (
              <option key={s} value={s}>{s}</option>
            ))}
          </Select>
          <Select value={canal} onChange={(e) => setCanal(e.target.value)}>
            <option value="Todos">Todos los canales</option>
            {CHANNELS.map((c) => (
              <option key={c} value={c}>{c}</option>
            ))}
          </Select>
          <Select value={destino} onChange={(e) => setDestino(e.target.value)}>
            <option value="Todos">Todos los destinos</option>
            {destinosTop.map((d) => (
              <option key={d.id} value={d.nombre}>{d.nombre}</option>
            ))}
          </Select>
          <Select value={vendedor} onChange={(e) => setVendedor(e.target.value)}>
            <option value="Todos">Todos los vendedores</option>
            {vendedores.map((v) => (
              <option key={v.id} value={v.id}>{v.nombre}</option>
            ))}
          </Select>
        </div>
        <div className="mt-3 flex items-center justify-between text-xs text-muted-foreground">
          <span>
            Mostrando <span className="font-semibold text-foreground">{filtered.length.toLocaleString("es-AR")}</span> de {leads.length.toLocaleString("es-AR")} leads
          </span>
          <button
            onClick={() => {
              setEstado("Todos");
              setCanal("Todos");
              setDestino("Todos");
              setVendedor("Todos");
              setSearch("");
            }}
            className="font-medium text-primary hover:underline"
          >
            Limpiar filtros
          </button>
        </div>
      </div>

      <div className="mt-4">
        <DataTable
          columns={columns}
          data={filtered}
          pageSize={12}
          onRowClick={(l) => router.push(`/leads/${l.id}`)}
          emptyMessage="No se encontraron leads con esos filtros"
        />
      </div>
    </div>
  );
}
