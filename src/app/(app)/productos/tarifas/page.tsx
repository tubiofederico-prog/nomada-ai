"use client";

import * as React from "react";
import Link from "next/link";
import {
  DollarSign,
  TrendingDown,
  TrendingUp,
  Layers,
  ArrowRight,
  Bed,
} from "lucide-react";
import { PageHeader, SectionCard } from "@/components/shared/page-header";
import { KpiCard } from "@/components/shared/kpi-card";
import { BarSeries } from "@/components/shared/charts";
import { Button } from "@/components/ui/button";
import { Select } from "@/components/ui/select";
import { Badge } from "@/components/ui/badge";
import { Table, TableHeader, TableBody, TableRow, TableHead, TableCell } from "@/components/ui/table";
import { paquetes, destinos } from "@/lib/data";
import { OPERADORES_LIST, destinoDe } from "@/lib/productos";
import { formatCurrency } from "@/lib/utils";

const OCUPACIONES = ["Simple", "Doble", "Triple", "Cuádruple"];

function tarifaDe(tarifas: { tipo: string; precio: number }[], tipo: string) {
  return tarifas.find((t) => t.tipo === tipo)?.precio ?? 0;
}

export default function TarifasPage() {
  const [destino, setDestino] = React.useState("Todos");
  const [operador, setOperador] = React.useState("Todos");

  const activos = React.useMemo(() => paquetes.filter((p) => p.estado === "Activo"), []);

  const filtered = React.useMemo(() => {
    return activos.filter((p) => {
      if (destino !== "Todos" && p.destino !== destino) return false;
      if (operador !== "Todos" && p.operador !== operador) return false;
      return true;
    });
  }, [activos, destino, operador]);

  const [paqueteId, setPaqueteId] = React.useState(activos[0]?.id ?? "");
  // Mantener la selección válida frente a los filtros.
  React.useEffect(() => {
    if (filtered.length && !filtered.some((p) => p.id === paqueteId)) {
      setPaqueteId(filtered[0].id);
    }
  }, [filtered, paqueteId]);

  const seleccionado = paquetes.find((p) => p.id === paqueteId) ?? filtered[0];

  const kpis = React.useMemo(() => {
    if (!filtered.length) return { promedio: 0, min: 0, max: 0, paquetes: 0 };
    const todas = filtered.flatMap((p) => p.tarifas.map((t) => t.precio));
    return {
      promedio: Math.round(todas.reduce((a, b) => a + b, 0) / todas.length),
      min: Math.min(...todas),
      max: Math.max(...todas),
      paquetes: filtered.length,
    };
  }, [filtered]);

  const barData = seleccionado
    ? seleccionado.tarifas.map((t) => ({ tipo: t.tipo, precio: t.precio }))
    : [];

  const matriz = filtered.slice(0, 18);

  return (
    <div>
      <PageHeader title="Tarifas" description="Matriz de precios por ocupación · paquetes activos">
        <Link href="/productos/paquetes">
          <Button variant="outline" size="sm">Ver paquetes <ArrowRight className="h-4 w-4" /></Button>
        </Link>
      </PageHeader>

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <KpiCard label="Tarifa promedio" value={formatCurrency(kpis.promedio)} delta={3.9} icon={DollarSign} tone="indigo" hint="todas las ocupaciones" />
        <KpiCard label="Más económica" value={formatCurrency(kpis.min)} delta={-2.1} icon={TrendingDown} tone="emerald" hint="mejor precio vigente" />
        <KpiCard label="Más alta" value={formatCurrency(kpis.max)} delta={5.4} icon={TrendingUp} tone="rose" hint="tarifa tope" />
        <KpiCard label="Paquetes en matriz" value={kpis.paquetes} delta={9.2} icon={Layers} tone="violet" />
      </div>

      <div className="mt-6 flex flex-wrap items-center gap-3">
        <Select value={destino} onChange={(e) => setDestino(e.target.value)} className="w-auto min-w-[150px]">
          <option value="Todos">Todos los destinos</option>
          {destinos.map((d) => (
            <option key={d.id} value={d.nombre}>{d.nombre}</option>
          ))}
        </Select>
        <Select value={operador} onChange={(e) => setOperador(e.target.value)} className="w-auto min-w-[150px]">
          <option value="Todos">Todos los operadores</option>
          {OPERADORES_LIST.map((o) => (
            <option key={o} value={o}>{o}</option>
          ))}
        </Select>
        <span className="ml-auto text-sm text-muted-foreground">{filtered.length} paquetes activos</span>
      </div>

      <div className="mt-6 grid grid-cols-1 gap-6 lg:grid-cols-3">
        {/* Detalle de tarifa seleccionada */}
        <SectionCard
          title="Desglose por paquete"
          description="Comparativa de las 4 ocupaciones"
          action={
            <Select value={paqueteId} onChange={(e) => setPaqueteId(e.target.value)} className="w-auto min-w-[180px]">
              {filtered.map((p) => (
                <option key={p.id} value={p.id}>{p.nombre}</option>
              ))}
              {filtered.length === 0 && <option value="">Sin paquetes</option>}
            </Select>
          }
        >
          {seleccionado ? (
            <div>
              <div className="mb-4 flex items-center gap-3">
                <div className={`flex h-10 w-10 items-center justify-center rounded-lg bg-gradient-to-br ${destinoDe(seleccionado.destinoId)?.imagen ?? "from-slate-400 to-slate-600"} text-lg`}>
                  {destinoDe(seleccionado.destinoId)?.emoji ?? "🌍"}
                </div>
                <div className="min-w-0">
                  <Link href={`/productos/paquetes/${seleccionado.id}`} className="truncate text-sm font-semibold hover:text-primary">
                    {seleccionado.nombre}
                  </Link>
                  <p className="text-xs text-muted-foreground">{seleccionado.operador} · {seleccionado.noches} noches</p>
                </div>
              </div>
              <BarSeries
                data={barData}
                xKey="tipo"
                height={220}
                bars={[{ key: "precio", name: "Precio", color: "var(--chart-1)" }]}
                formatter={(v) => formatCurrency(v)}
              />
              <div className="mt-3 grid grid-cols-2 gap-2 sm:grid-cols-4">
                {seleccionado.tarifas.map((t) => (
                  <div key={t.tipo} className="rounded-lg border border-border bg-muted/30 p-2.5 text-center">
                    <p className="flex items-center justify-center gap-1 text-[11px] text-muted-foreground"><Bed className="h-3 w-3" /> {t.tipo}</p>
                    <p className="text-sm font-bold">{formatCurrency(t.precio)}</p>
                  </div>
                ))}
              </div>
            </div>
          ) : (
            <p className="py-10 text-center text-sm text-muted-foreground">No hay paquetes para los filtros seleccionados.</p>
          )}
        </SectionCard>

        {/* Matriz */}
        <SectionCard title="Matriz de tarifas" description="Precio por ocupación" className="lg:col-span-2" bodyClassName="p-0">
          <div className="overflow-x-auto">
            <Table>
              <TableHeader>
                <TableRow className="hover:bg-transparent">
                  <TableHead>Paquete</TableHead>
                  {OCUPACIONES.map((o) => (
                    <TableHead key={o} className="text-right">{o}</TableHead>
                  ))}
                </TableRow>
              </TableHeader>
              <TableBody>
                {matriz.map((p) => {
                  const min = Math.min(...p.tarifas.map((t) => t.precio));
                  const max = Math.max(...p.tarifas.map((t) => t.precio));
                  return (
                    <TableRow key={p.id} className="cursor-pointer" onClick={() => setPaqueteId(p.id)}>
                      <TableCell>
                        <div className="flex items-center gap-2">
                          <span className="text-base">{destinoDe(p.destinoId)?.emoji ?? "🌍"}</span>
                          <div className="min-w-0">
                            <p className="max-w-[200px] truncate text-sm font-medium">{p.nombre}</p>
                            <p className="text-xs text-muted-foreground">{p.operador}</p>
                          </div>
                        </div>
                      </TableCell>
                      {OCUPACIONES.map((o) => {
                        const precio = tarifaDe(p.tarifas, o);
                        return (
                          <TableCell key={o} className="text-right tabular-nums">
                            <span className={precio === min ? "font-semibold text-emerald-600 dark:text-emerald-400" : precio === max ? "font-semibold text-rose-600 dark:text-rose-400" : ""}>
                              {formatCurrency(precio)}
                            </span>
                          </TableCell>
                        );
                      })}
                    </TableRow>
                  );
                })}
                {matriz.length === 0 && (
                  <TableRow>
                    <TableCell colSpan={5} className="h-32 text-center text-muted-foreground">Sin tarifas para esos filtros</TableCell>
                  </TableRow>
                )}
              </TableBody>
            </Table>
          </div>
          <div className="flex flex-wrap items-center gap-4 border-t border-border px-4 py-3 text-xs text-muted-foreground">
            <span className="flex items-center gap-1.5"><span className="h-2 w-2 rounded-full bg-emerald-500" /> Tarifa más baja del paquete</span>
            <span className="flex items-center gap-1.5"><span className="h-2 w-2 rounded-full bg-rose-500" /> Tarifa más alta del paquete</span>
            <span className="ml-auto">Mostrando {matriz.length} de {filtered.length}</span>
          </div>
        </SectionCard>
      </div>
    </div>
  );
}
