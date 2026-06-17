"use client";

import * as React from "react";
import {
  Hotel as HotelIcon,
  Star,
  DollarSign,
  Award,
  Plus,
  Pencil,
  Eye,
} from "lucide-react";
import { PageHeader } from "@/components/shared/page-header";
import { KpiCard } from "@/components/shared/kpi-card";
import { DataTable, type Column } from "@/components/shared/data-table";
import { Button } from "@/components/ui/button";
import { Select } from "@/components/ui/select";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Badge } from "@/components/ui/badge";
import { Dropdown, DropdownItem } from "@/components/ui/dropdown";
import { Dialog, DialogHeader, DialogTitle, DialogBody, DialogFooter } from "@/components/ui/dialog";
import { hoteles, destinos } from "@/lib/data";
import { REGIMENES_LIST } from "@/lib/productos";
import { formatCurrency, formatNumber } from "@/lib/utils";
import type { Hotel } from "@/lib/data";

function Stars({ n }: { n: number }) {
  return (
    <span className="inline-flex items-center gap-0.5">
      {Array.from({ length: 5 }).map((_, i) => (
        <Star key={i} className={`h-3.5 w-3.5 ${i < n ? "fill-amber-400 text-amber-400" : "text-muted-foreground/30"}`} />
      ))}
    </span>
  );
}

export default function HotelesPage() {
  const [destino, setDestino] = React.useState("Todos");
  const [estrellas, setEstrellas] = React.useState("Todas");
  const [regimen, setRegimen] = React.useState("Todos");
  const [dialog, setDialog] = React.useState<{ open: boolean; hotel: Hotel | null }>({ open: false, hotel: null });

  const filtered = React.useMemo(() => {
    return hoteles.filter((h) => {
      if (destino !== "Todos" && h.destino !== destino) return false;
      if (estrellas !== "Todas" && h.estrellas !== Number(estrellas)) return false;
      if (regimen !== "Todos" && h.regimen !== regimen) return false;
      return true;
    });
  }, [destino, estrellas, regimen]);

  const kpis = React.useMemo(() => {
    const precio = hoteles.reduce((a, h) => a + h.precioNoche, 0) / hoteles.length;
    const rating = hoteles.reduce((a, h) => a + h.rating, 0) / hoteles.length;
    const cinco = hoteles.filter((h) => h.estrellas === 5).length;
    return {
      total: hoteles.length,
      precio: Math.round(precio),
      rating: +rating.toFixed(1),
      cinco,
    };
  }, []);

  const columns: Column<Hotel>[] = [
    {
      key: "nombre",
      header: "Hotel",
      sortable: true,
      accessor: (h) => h.nombre,
      render: (h) => {
        const d = destinos.find((x) => x.id === h.destinoId);
        return (
          <div className="flex items-center gap-3">
            <div className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-gradient-to-br ${d?.imagen ?? "from-slate-400 to-slate-600"} text-base`}>
              {d?.emoji ?? "🏨"}
            </div>
            <div className="min-w-0">
              <p className="truncate font-medium text-foreground">{h.nombre}</p>
              <p className="truncate text-xs text-muted-foreground">{h.destino}</p>
            </div>
          </div>
        );
      },
    },
    { key: "estrellas", header: "Categoría", sortable: true, accessor: (h) => h.estrellas, render: (h) => <Stars n={h.estrellas} /> },
    { key: "regimen", header: "Régimen", sortable: true, accessor: (h) => h.regimen, render: (h) => <Badge variant="secondary">{h.regimen}</Badge> },
    {
      key: "servicios",
      header: "Servicios",
      render: (h) => (
        <div className="flex flex-wrap gap-1">
          {h.servicios.slice(0, 3).map((s) => (
            <Badge key={s} variant="outline" className="text-[11px]">{s}</Badge>
          ))}
          {h.servicios.length > 3 && <Badge variant="slate" className="text-[11px]">+{h.servicios.length - 3}</Badge>}
        </div>
      ),
    },
    {
      key: "precioNoche",
      header: "Precio/noche",
      sortable: true,
      accessor: (h) => h.precioNoche,
      className: "text-right",
      render: (h) => <span className="font-medium tabular-nums">{formatCurrency(h.precioNoche)}</span>,
    },
    {
      key: "rating",
      header: "Rating",
      sortable: true,
      accessor: (h) => h.rating,
      className: "text-right",
      render: (h) => (
        <span className="inline-flex items-center gap-1 font-medium tabular-nums">
          <Star className="h-3.5 w-3.5 fill-amber-400 text-amber-400" /> {h.rating}
        </span>
      ),
    },
    {
      key: "acciones",
      header: "",
      className: "text-right",
      render: (h) => (
        <Dropdown trigger={<Button variant="ghost" size="icon-sm"><Eye className="h-4 w-4" /></Button>}>
          <DropdownItem onClick={() => setDialog({ open: true, hotel: h })}>
            <Pencil className="h-4 w-4" /> Editar hotel
          </DropdownItem>
          <DropdownItem onClick={() => setDialog({ open: true, hotel: h })}>
            <Eye className="h-4 w-4" /> Ver detalle
          </DropdownItem>
        </Dropdown>
      ),
    },
  ];

  return (
    <div>
      <PageHeader title="Hoteles" description="Inventario de hoteles con convenio y tarifas por noche">
        <Button size="sm" variant="gradient" onClick={() => setDialog({ open: true, hotel: null })}>
          <Plus className="h-4 w-4" /> Nuevo hotel
        </Button>
      </PageHeader>

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <KpiCard label="Hoteles" value={kpis.total} delta={6.8} icon={HotelIcon} tone="indigo" hint="con convenio" />
        <KpiCard label="Precio medio/noche" value={formatCurrency(kpis.precio)} delta={3.4} icon={DollarSign} tone="violet" />
        <KpiCard label="Rating medio" value={kpis.rating} delta={0.8} icon={Star} tone="amber" hint="sobre 5" />
        <KpiCard label="Hoteles 5★" value={kpis.cinco} delta={9.1} icon={Award} tone="emerald" hint="categoría premium" />
      </div>

      <div className="mt-6 flex flex-wrap items-center gap-3">
        <Select value={destino} onChange={(e) => setDestino(e.target.value)} className="w-auto min-w-[150px]">
          <option value="Todos">Todos los destinos</option>
          {destinos.map((d) => (
            <option key={d.id} value={d.nombre}>{d.nombre}</option>
          ))}
        </Select>
        <Select value={estrellas} onChange={(e) => setEstrellas(e.target.value)} className="w-auto min-w-[130px]">
          <option value="Todas">Todas las ★</option>
          {[5, 4, 3].map((s) => (
            <option key={s} value={s}>{s} estrellas</option>
          ))}
        </Select>
        <Select value={regimen} onChange={(e) => setRegimen(e.target.value)} className="w-auto min-w-[160px]">
          <option value="Todos">Todos los regímenes</option>
          {REGIMENES_LIST.map((r) => (
            <option key={r} value={r}>{r}</option>
          ))}
        </Select>
        <span className="ml-auto text-sm text-muted-foreground">{formatNumber(filtered.length)} hoteles</span>
      </div>

      <div className="mt-4">
        <DataTable columns={columns} data={filtered} pageSize={12} onRowClick={(h) => setDialog({ open: true, hotel: h })} emptyMessage="No hay hoteles con esos filtros" />
      </div>

      <Dialog open={dialog.open} onClose={() => setDialog({ open: false, hotel: null })} size="lg">
        <DialogHeader>
          <DialogTitle>{dialog.hotel ? dialog.hotel.nombre : "Nuevo hotel"}</DialogTitle>
        </DialogHeader>
        <DialogBody>
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <div className="space-y-1.5 sm:col-span-2">
              <Label htmlFor="h-nombre">Nombre</Label>
              <Input id="h-nombre" defaultValue={dialog.hotel?.nombre} placeholder="Grand Resort & Spa" />
            </div>
            <div className="space-y-1.5">
              <Label htmlFor="h-destino">Destino</Label>
              <Select id="h-destino" defaultValue={dialog.hotel?.destino}>
                {destinos.map((d) => (
                  <option key={d.id} value={d.nombre}>{d.nombre}</option>
                ))}
              </Select>
            </div>
            <div className="space-y-1.5">
              <Label htmlFor="h-estrellas">Categoría</Label>
              <Select id="h-estrellas" defaultValue={dialog.hotel?.estrellas}>
                {[5, 4, 3].map((s) => (
                  <option key={s} value={s}>{s} estrellas</option>
                ))}
              </Select>
            </div>
            <div className="space-y-1.5">
              <Label htmlFor="h-regimen">Régimen</Label>
              <Select id="h-regimen" defaultValue={dialog.hotel?.regimen}>
                {REGIMENES_LIST.map((r) => (
                  <option key={r} value={r}>{r}</option>
                ))}
              </Select>
            </div>
            <div className="space-y-1.5">
              <Label htmlFor="h-precio">Precio/noche (USD)</Label>
              <Input id="h-precio" type="number" defaultValue={dialog.hotel?.precioNoche} placeholder="180" />
            </div>
            {dialog.hotel && (
              <div className="space-y-1.5 sm:col-span-2">
                <Label>Servicios</Label>
                <div className="flex flex-wrap gap-1.5">
                  {dialog.hotel.servicios.map((s) => (
                    <Badge key={s} variant="outline">{s}</Badge>
                  ))}
                </div>
              </div>
            )}
          </div>
        </DialogBody>
        <DialogFooter>
          <Button variant="outline" onClick={() => setDialog({ open: false, hotel: null })}>Cancelar</Button>
          <Button variant="gradient" onClick={() => setDialog({ open: false, hotel: null })}>
            {dialog.hotel ? "Guardar cambios" : "Crear hotel"}
          </Button>
        </DialogFooter>
      </Dialog>
    </div>
  );
}
