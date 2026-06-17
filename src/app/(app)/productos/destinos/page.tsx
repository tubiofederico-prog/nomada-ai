"use client";

import * as React from "react";
import {
  MapPin,
  Globe2,
  TrendingUp,
  Eye,
  Plus,
  Search,
  Pencil,
  Trash2,
  ArrowUpRight,
  ArrowDownRight,
} from "lucide-react";
import { PageHeader } from "@/components/shared/page-header";
import { KpiCard } from "@/components/shared/kpi-card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Select } from "@/components/ui/select";
import { Label } from "@/components/ui/label";
import { Badge } from "@/components/ui/badge";
import { Dialog, DialogHeader, DialogTitle, DialogBody, DialogFooter } from "@/components/ui/dialog";
import { destinos } from "@/lib/data";
import { REGIONES_LIST } from "@/lib/productos";
import { formatCurrency, formatNumber } from "@/lib/utils";
import type { Destino } from "@/lib/data";

export default function DestinosPage() {
  const [search, setSearch] = React.useState("");
  const [region, setRegion] = React.useState("Todas");
  const [dialog, setDialog] = React.useState<{ open: boolean; destino: Destino | null }>({ open: false, destino: null });

  const filtered = React.useMemo(() => {
    const q = search.trim().toLowerCase();
    return destinos.filter((d) => {
      if (region !== "Todas" && d.region !== region) return false;
      if (q && !d.nombre.toLowerCase().includes(q) && !d.pais.toLowerCase().includes(q)) return false;
      return true;
    });
  }, [search, region]);

  const kpis = React.useMemo(() => {
    const consultas = destinos.reduce((a, d) => a + d.consultas, 0);
    const conv = destinos.reduce((a, d) => a + d.conversion, 0) / destinos.length;
    const enAlza = destinos.filter((d) => d.tendencia > 0).length;
    return {
      total: destinos.length,
      regiones: REGIONES_LIST.length,
      consultas,
      conversion: +conv.toFixed(1),
      enAlza,
    };
  }, []);

  return (
    <div>
      <PageHeader title="Destinos" description="Catálogo de destinos comerciales y su rendimiento">
        <Button size="sm" variant="gradient" onClick={() => setDialog({ open: true, destino: null })}>
          <Plus className="h-4 w-4" /> Nuevo destino
        </Button>
      </PageHeader>

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <KpiCard label="Destinos activos" value={kpis.total} delta={4.1} icon={MapPin} tone="indigo" hint={`${kpis.regiones} regiones`} />
        <KpiCard label="Consultas totales" value={formatNumber(kpis.consultas)} delta={11.3} icon={Eye} tone="sky" hint="últimos 30 días" />
        <KpiCard label="Conversión media" value={`${kpis.conversion}%`} delta={2.7} icon={TrendingUp} tone="emerald" />
        <KpiCard label="Destinos en alza" value={kpis.enAlza} delta={8.4} icon={Globe2} tone="violet" hint="tendencia positiva" />
      </div>

      <div className="mt-6 flex flex-wrap items-center gap-3">
        <div className="relative w-full max-w-xs">
          <Search className="pointer-events-none absolute left-2.5 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
          <Input placeholder="Buscar destino o país…" value={search} onChange={(e) => setSearch(e.target.value)} className="pl-8" />
        </div>
        <Select value={region} onChange={(e) => setRegion(e.target.value)} className="w-auto min-w-[150px]">
          <option value="Todas">Todas las regiones</option>
          {REGIONES_LIST.map((r) => (
            <option key={r} value={r}>{r}</option>
          ))}
        </Select>
        <span className="ml-auto text-sm text-muted-foreground">{formatNumber(filtered.length)} destinos</span>
      </div>

      <div className="mt-4 grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
        {filtered.map((d) => {
          const up = d.tendencia >= 0;
          return (
            <div key={d.id} className="group flex flex-col overflow-hidden rounded-xl border border-border bg-card shadow-sm transition-all hover:-translate-y-0.5 hover:shadow-md">
              <div className={`relative flex h-24 items-center justify-center bg-gradient-to-br ${d.imagen}`}>
                <span className="text-4xl drop-shadow">{d.emoji}</span>
                <Badge variant="slate" className="absolute left-2 top-2 bg-black/30 text-white backdrop-blur-sm">{d.region}</Badge>
                <div className="absolute right-2 top-2 flex gap-1">
                  <button
                    onClick={() => setDialog({ open: true, destino: d })}
                    className="flex h-7 w-7 items-center justify-center rounded-md bg-black/30 text-white backdrop-blur-sm transition-colors hover:bg-black/50"
                    title="Editar"
                  >
                    <Pencil className="h-3.5 w-3.5" />
                  </button>
                  <button
                    className="flex h-7 w-7 items-center justify-center rounded-md bg-black/30 text-white backdrop-blur-sm transition-colors hover:bg-rose-500/80"
                    title="Eliminar"
                  >
                    <Trash2 className="h-3.5 w-3.5" />
                  </button>
                </div>
              </div>
              <div className="flex flex-1 flex-col p-4">
                <p className="text-sm font-semibold group-hover:text-primary">{d.nombre}</p>
                <p className="text-xs text-muted-foreground">{d.pais}</p>
                <div className="mt-3 grid grid-cols-2 gap-2 text-xs">
                  <div>
                    <p className="text-muted-foreground">Consultas</p>
                    <p className="font-medium text-foreground">{formatNumber(d.consultas)}</p>
                  </div>
                  <div>
                    <p className="text-muted-foreground">Conversión</p>
                    <p className="font-medium text-foreground">{d.conversion}%</p>
                  </div>
                </div>
                <div className="mt-auto flex items-center justify-between border-t border-border pt-3">
                  <div>
                    <p className="text-[11px] text-muted-foreground">desde</p>
                    <p className="text-sm font-bold">{formatCurrency(d.precioDesde)}</p>
                  </div>
                  <span className={`flex items-center gap-0.5 text-xs font-medium ${up ? "text-emerald-600 dark:text-emerald-400" : "text-rose-600 dark:text-rose-400"}`}>
                    {up ? <ArrowUpRight className="h-3.5 w-3.5" /> : <ArrowDownRight className="h-3.5 w-3.5" />}
                    {up ? "+" : ""}{d.tendencia}%
                  </span>
                </div>
              </div>
            </div>
          );
        })}
        {filtered.length === 0 && (
          <div className="col-span-full rounded-xl border border-dashed border-border bg-card/50 px-6 py-14 text-center text-sm text-muted-foreground">
            No hay destinos que coincidan con la búsqueda.
          </div>
        )}
      </div>

      <Dialog open={dialog.open} onClose={() => setDialog({ open: false, destino: null })}>
        <DialogHeader>
          <DialogTitle>{dialog.destino ? `Editar ${dialog.destino.nombre}` : "Nuevo destino"}</DialogTitle>
        </DialogHeader>
        <DialogBody>
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <div className="space-y-1.5 sm:col-span-2">
              <Label htmlFor="nombre">Nombre del destino</Label>
              <Input id="nombre" defaultValue={dialog.destino?.nombre} placeholder="Ej. Cancún" />
            </div>
            <div className="space-y-1.5">
              <Label htmlFor="pais">País</Label>
              <Input id="pais" defaultValue={dialog.destino?.pais} placeholder="Ej. México" />
            </div>
            <div className="space-y-1.5">
              <Label htmlFor="region">Región</Label>
              <Select id="region" defaultValue={dialog.destino?.region}>
                {REGIONES_LIST.map((r) => (
                  <option key={r} value={r}>{r}</option>
                ))}
              </Select>
            </div>
            <div className="space-y-1.5">
              <Label htmlFor="precio">Precio desde (USD)</Label>
              <Input id="precio" type="number" defaultValue={dialog.destino?.precioDesde} placeholder="680" />
            </div>
          </div>
        </DialogBody>
        <DialogFooter>
          <Button variant="outline" onClick={() => setDialog({ open: false, destino: null })}>Cancelar</Button>
          <Button variant="gradient" onClick={() => setDialog({ open: false, destino: null })}>
            {dialog.destino ? "Guardar cambios" : "Crear destino"}
          </Button>
        </DialogFooter>
      </Dialog>
    </div>
  );
}
