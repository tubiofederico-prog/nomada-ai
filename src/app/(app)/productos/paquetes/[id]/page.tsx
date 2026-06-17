"use client";

import * as React from "react";
import Link from "next/link";
import { useParams } from "next/navigation";
import {
  ArrowLeft,
  PackageX,
  Check,
  MapPin,
  Hotel as HotelIcon,
  Star,
  Calendar,
  Building2,
  ShoppingBag,
  Bed,
  Pencil,
  Sparkles,
  Moon,
} from "lucide-react";
import { PageHeader, SectionCard } from "@/components/shared/page-header";
import { EmptyState } from "@/components/shared/empty-state";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Separator } from "@/components/ui/separator";
import { getPaquete } from "@/lib/data";
import { destinoDe, hotelDe, paqueteEstadoVariant } from "@/lib/productos";
import { formatCurrency, formatNumber, formatDate } from "@/lib/utils";

const ITINERARIO_PLANTILLA = [
  { titulo: "Llegada y check-in", desc: "Recepción en el aeropuerto, traslado al hotel y tarde libre." },
  { titulo: "City tour panorámico", desc: "Recorrido guiado por los principales puntos de interés." },
  { titulo: "Excursión de día completo", desc: "Actividad destacada del destino con almuerzo incluido." },
  { titulo: "Día libre", desc: "Jornada a disposición para playa, compras o actividades opcionales." },
  { titulo: "Experiencia gastronómica", desc: "Tour culinario y degustación de la cocina local." },
  { titulo: "Excursión opcional", desc: "Actividad recomendada según temporada y clima." },
  { titulo: "Relax y wellness", desc: "Acceso a spa y tiempo libre en el resort." },
  { titulo: "Aventura y naturaleza", desc: "Caminatas, deportes o exploración del entorno natural." },
  { titulo: "Compras y cultura", desc: "Visita a mercados y barrios típicos." },
  { titulo: "Atardecer especial", desc: "Punto panorámico para el atardecer + cena sugerida." },
  { titulo: "Jornada libre", desc: "Tiempo a disposición del pasajero." },
  { titulo: "Última excursión", desc: "Actividad de cierre antes del regreso." },
  { titulo: "Pre-check-out", desc: "Mañana libre y preparativos del regreso." },
  { titulo: "Check-out y regreso", desc: "Traslado al aeropuerto y vuelo de retorno." },
];

export default function PaqueteDetallePage() {
  const params = useParams<{ id: string }>();
  const p = getPaquete(params.id);

  if (!p) {
    return (
      <div>
        <PageHeader title="Paquete no encontrado" description="El producto que buscás no existe o fue dado de baja" />
        <EmptyState
          icon={PackageX}
          title="Paquete inexistente"
          description="No pudimos encontrar este paquete en el catálogo."
          action={
            <Link href="/productos/paquetes">
              <Button variant="gradient"><ArrowLeft className="h-4 w-4" /> Volver al listado</Button>
            </Link>
          }
        />
      </div>
    );
  }

  const d = destinoDe(p.destinoId);
  const hotel = hotelDe(p.hotelId);
  const itinerario = Array.from({ length: p.noches }).map((_, i) => ITINERARIO_PLANTILLA[i % ITINERARIO_PLANTILLA.length]);

  return (
    <div>
      <div className="mb-4">
        <Link href="/productos/paquetes" className="inline-flex items-center gap-1 text-sm text-muted-foreground hover:text-foreground">
          <ArrowLeft className="h-4 w-4" /> Volver a paquetes
        </Link>
      </div>

      {/* Hero */}
      <div className={`relative overflow-hidden rounded-2xl bg-gradient-to-br ${d?.imagen ?? "from-slate-500 to-slate-700"} p-6 text-white shadow-sm sm:p-8`}>
        <div className="absolute -right-6 -top-6 text-[140px] opacity-20 select-none">{d?.emoji ?? "🌍"}</div>
        <div className="relative">
          <div className="flex flex-wrap items-center gap-2">
            <Badge variant={paqueteEstadoVariant(p.estado)} className="shadow">{p.estado}</Badge>
            <Badge variant="slate" className="bg-black/30 text-white backdrop-blur-sm">{p.operador}</Badge>
            <span className="inline-flex items-center gap-1 rounded-full bg-black/30 px-2.5 py-0.5 text-xs backdrop-blur-sm">
              <Moon className="h-3 w-3" /> {p.noches} noches
            </span>
          </div>
          <h1 className="mt-3 text-2xl font-bold sm:text-3xl">{p.nombre}</h1>
          <p className="mt-1 flex items-center gap-1.5 text-sm text-white/90">
            <MapPin className="h-4 w-4" /> {p.destino}{d ? `, ${d.pais}` : ""}
          </p>
          <p className="mt-4 text-sm text-white/80">desde</p>
          <p className="text-3xl font-bold">{formatCurrency(p.precioBase)}</p>
        </div>
      </div>

      <div className="mt-6 grid grid-cols-1 gap-6 lg:grid-cols-3">
        {/* Columna izquierda */}
        <div className="space-y-6 lg:col-span-2">
          <SectionCard title="Descripción" description="Sobre este paquete">
            <p className="text-sm leading-relaxed text-muted-foreground">
              Disfrutá de {p.noches} noches en {p.destino} con alojamiento en {p.hotel}. Una propuesta {p.operador} cuidadosamente
              diseñada que combina confort, ubicación privilegiada y experiencias auténticas. Ideal para quienes buscan
              aprovechar al máximo su estadía con servicios incluidos y asistencia permanente.
            </p>
          </SectionCard>

          <SectionCard title="Servicios incluidos" description={`${p.servicios.length} prestaciones`}>
            <div className="grid grid-cols-1 gap-2 sm:grid-cols-2">
              {p.servicios.map((s) => (
                <div key={s} className="flex items-center gap-2 rounded-lg border border-border bg-muted/30 px-3 py-2 text-sm">
                  <span className="flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-emerald-500/15">
                    <Check className="h-3 w-3 text-emerald-600 dark:text-emerald-400" />
                  </span>
                  {s}
                </div>
              ))}
            </div>
          </SectionCard>

          <SectionCard title="Itinerario" description={`Recorrido día a día · ${p.noches} noches`}>
            <ol className="relative space-y-5 border-l border-border pl-6">
              {itinerario.map((dia, i) => (
                <li key={i} className="relative">
                  <span className="absolute -left-[31px] flex h-6 w-6 items-center justify-center rounded-full bg-primary text-[11px] font-semibold text-primary-foreground">
                    {i + 1}
                  </span>
                  <p className="text-sm font-medium">Día {i + 1} · {dia.titulo}</p>
                  <p className="text-xs text-muted-foreground">{dia.desc}</p>
                </li>
              ))}
            </ol>
          </SectionCard>

          <SectionCard title="Galería" description="Vistas del destino">
            <div className="grid grid-cols-2 gap-3 sm:grid-cols-3">
              {Array.from({ length: 6 }).map((_, i) => (
                <div
                  key={i}
                  className={`flex aspect-[4/3] items-center justify-center rounded-lg bg-gradient-to-br ${d?.imagen ?? "from-slate-400 to-slate-600"} text-3xl ${i % 2 === 0 ? "opacity-100" : "opacity-80"}`}
                >
                  <span className="drop-shadow">{d?.emoji ?? "🌍"}</span>
                </div>
              ))}
            </div>
          </SectionCard>
        </div>

        {/* Columna derecha: booking card */}
        <div className="space-y-6">
          <div className="sticky top-4 space-y-4 rounded-xl border border-border bg-card p-5 shadow-sm">
            <div>
              <p className="text-xs text-muted-foreground">Precio base (ocupación doble)</p>
              <p className="text-3xl font-bold">{formatCurrency(p.precioBase)}</p>
              <p className="text-xs text-muted-foreground">por persona · {p.noches} noches</p>
            </div>

            <Separator />

            <div>
              <p className="mb-2 text-sm font-semibold">Tarifas por ocupación</p>
              <div className="overflow-hidden rounded-lg border border-border">
                {p.tarifas.map((t, i) => (
                  <div key={t.tipo} className={`flex items-center justify-between px-3 py-2 text-sm ${i % 2 === 1 ? "bg-muted/30" : ""}`}>
                    <span className="flex items-center gap-1.5 text-muted-foreground">
                      <Bed className="h-3.5 w-3.5" /> {t.tipo}
                    </span>
                    <span className="font-medium tabular-nums">{formatCurrency(t.precio)}</span>
                  </div>
                ))}
              </div>
            </div>

            <Separator />

            <div className="space-y-2.5 text-sm">
              <div className="flex items-center justify-between">
                <span className="flex items-center gap-1.5 text-muted-foreground"><HotelIcon className="h-3.5 w-3.5" /> Hotel</span>
                <span className="max-w-[55%] truncate text-right font-medium">{p.hotel}</span>
              </div>
              {hotel && (
                <>
                  <div className="flex items-center justify-between">
                    <span className="flex items-center gap-1.5 text-muted-foreground"><Star className="h-3.5 w-3.5" /> Categoría</span>
                    <span className="inline-flex items-center gap-0.5">
                      {Array.from({ length: hotel.estrellas }).map((_, i) => (
                        <Star key={i} className="h-3.5 w-3.5 fill-amber-400 text-amber-400" />
                      ))}
                    </span>
                  </div>
                  <div className="flex items-center justify-between">
                    <span className="text-muted-foreground">Régimen</span>
                    <Badge variant="secondary">{hotel.regimen}</Badge>
                  </div>
                  <div className="flex items-center justify-between">
                    <span className="text-muted-foreground">Rating</span>
                    <span className="inline-flex items-center gap-1 font-medium"><Star className="h-3.5 w-3.5 fill-amber-400 text-amber-400" />{hotel.rating}</span>
                  </div>
                </>
              )}
              <div className="flex items-center justify-between">
                <span className="flex items-center gap-1.5 text-muted-foreground"><Building2 className="h-3.5 w-3.5" /> Operador</span>
                <span className="font-medium">{p.operador}</span>
              </div>
              <div className="flex items-center justify-between">
                <span className="flex items-center gap-1.5 text-muted-foreground"><Calendar className="h-3.5 w-3.5" /> Salida</span>
                <span className="font-medium">{formatDate(p.salida)}</span>
              </div>
              <div className="flex items-center justify-between">
                <span className="flex items-center gap-1.5 text-muted-foreground"><ShoppingBag className="h-3.5 w-3.5" /> Vendidos</span>
                <span className="font-medium">{formatNumber(p.vendidos)}</span>
              </div>
            </div>

            <div className="flex flex-col gap-2 pt-1">
              <Link href="/bandeja">
                <Button variant="gradient" className="w-full"><Sparkles className="h-4 w-4" /> Cotizar</Button>
              </Link>
              <Link href="/productos/paquetes">
                <Button variant="outline" className="w-full"><Pencil className="h-4 w-4" /> Editar</Button>
              </Link>
            </div>
          </div>

          {hotel && (
            <SectionCard title="Servicios del hotel">
              <div className="flex flex-wrap gap-1.5">
                {hotel.servicios.map((s) => (
                  <Badge key={s} variant="outline">{s}</Badge>
                ))}
              </div>
            </SectionCard>
          )}
        </div>
      </div>
    </div>
  );
}
