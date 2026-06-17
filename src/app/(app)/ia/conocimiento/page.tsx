"use client";

import { useState, useMemo } from "react";
import Link from "next/link";
import {
  ArrowLeft,
  Plus,
  Search,
  Pencil,
  Trash2,
  Library,
  HelpCircle,
  MapPin,
  BedDouble,
  FileText,
  Tag,
  Star,
  Bot,
  Save,
  Sparkles,
} from "lucide-react";
import { PageHeader } from "@/components/shared/page-header";
import { KpiCard } from "@/components/shared/kpi-card";
import { EmptyState } from "@/components/shared/empty-state";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Label } from "@/components/ui/label";
import { Select } from "@/components/ui/select";
import { Dialog, DialogHeader, DialogTitle, DialogBody, DialogFooter } from "@/components/ui/dialog";
import { destinos, hoteles } from "@/lib/data";
import { formatCurrency } from "@/lib/utils";

type Cat = "FAQs" | "Destinos" | "Hoteles" | "Políticas" | "Promociones";

const CATS: { v: Cat; label: string; icon: typeof HelpCircle }[] = [
  { v: "FAQs", label: "FAQs", icon: HelpCircle },
  { v: "Destinos", label: "Destinos", icon: MapPin },
  { v: "Hoteles", label: "Hoteles", icon: BedDouble },
  { v: "Políticas", label: "Políticas", icon: FileText },
  { v: "Promociones", label: "Promociones", icon: Tag },
];

const FAQS = [
  { id: "f1", q: "¿Ofrecen financiación en cuotas?", a: "Sí, financiamos hasta en 12 cuotas sin interés con tarjetas seleccionadas y hasta 18 cuotas con interés." },
  { id: "f2", q: "¿Los paquetes incluyen los vuelos?", a: "La mayoría de los paquetes incluyen aéreo ida y vuelta, hotel y traslados. Cada propuesta detalla qué incluye." },
  { id: "f3", q: "¿Qué documentación necesito para viajar?", a: "Para destinos del Mercosur basta el DNI vigente. Para el resto se requiere pasaporte con 6 meses de validez y, según el país, visa." },
  { id: "f4", q: "¿Puedo modificar o cancelar mi reserva?", a: "Sí, según las condiciones de cada tarifa. Las tarifas flexibles permiten cambios sin cargo hasta 30 días antes." },
  { id: "f5", q: "¿Incluyen asistencia al viajero?", a: "Todos nuestros paquetes incluyen asistencia médica básica. Se puede ampliar la cobertura con un adicional." },
  { id: "f6", q: "¿Cómo reservo un paquete?", a: "Te enviamos la propuesta, abonás una seña del 30% para congelar la tarifa y el saldo hasta 21 días antes de la salida." },
  { id: "f7", q: "¿Trabajan con grupos y egresados?", a: "Sí, contamos con un área dedicada a grupos, contingentes y viajes de egresados con tarifas especiales." },
];

const POLITICAS = [
  { id: "p1", titulo: "Política de cancelación", texto: "Cancelaciones con más de 30 días: reembolso del 90%. Entre 30 y 15 días: 50%. Menos de 15 días: sin reembolso, salvo tarifa flexible." },
  { id: "p2", titulo: "Política de equipaje", texto: "Las franquicias de equipaje dependen de la aerolínea. Por defecto incluye 1 valija de 23 kg en bodega y 1 de mano de 8 kg." },
  { id: "p3", titulo: "Política de seña y pagos", texto: "Seña del 30% para confirmar. Saldo hasta 21 días antes de la salida. Aceptamos tarjeta, transferencia y efectivo." },
  { id: "p4", titulo: "Política de menores", texto: "Menores que viajan sin ambos padres requieren autorización de viaje. Asesoramos el trámite sin cargo." },
];

const PROMOS = [
  { id: "pr1", titulo: "Reserva anticipada Caribe", texto: "15% off reservando con 90 días de anticipación a Cancún, Punta Cana y Aruba.", vigencia: "Hasta 31/07/2026" },
  { id: "pr2", titulo: "Cuotas sin interés", texto: "Hasta 12 cuotas sin interés en todos los paquetes a Brasil con tarjetas seleccionadas.", vigencia: "Permanente" },
  { id: "pr3", titulo: "Luna de miel", texto: "Upgrade de habitación y botella de espumante de regalo en destinos seleccionados.", vigencia: "Hasta 30/09/2026" },
  { id: "pr4", titulo: "Black Travel Week", texto: "Hasta 25% off en Europa y descuentos exclusivos por 7 días.", vigencia: "Nov 2026" },
];

export default function ConocimientoPage() {
  const [cat, setCat] = useState<Cat>("FAQs");
  const [q, setQ] = useState("");
  const [openNew, setOpenNew] = useState(false);

  const totalArticulos = FAQS.length + destinos.length + hoteles.length + POLITICAS.length + PROMOS.length;
  const term = q.trim().toLowerCase();

  const faqs = useMemo(() => FAQS.filter((f) => !term || f.q.toLowerCase().includes(term) || f.a.toLowerCase().includes(term)), [term]);
  const dests = useMemo(() => destinos.filter((d) => !term || d.nombre.toLowerCase().includes(term) || d.pais.toLowerCase().includes(term)), [term]);
  const hots = useMemo(() => hoteles.filter((h) => !term || h.nombre.toLowerCase().includes(term) || h.destino.toLowerCase().includes(term)).slice(0, 24), [term]);
  const pols = useMemo(() => POLITICAS.filter((p) => !term || p.titulo.toLowerCase().includes(term) || p.texto.toLowerCase().includes(term)), [term]);
  const promos = useMemo(() => PROMOS.filter((p) => !term || p.titulo.toLowerCase().includes(term) || p.texto.toLowerCase().includes(term)), [term]);

  const count = { FAQs: faqs.length, Destinos: dests.length, Hoteles: hots.length, Políticas: pols.length, Promociones: promos.length }[cat];

  const actions = (
    <div className="flex gap-1 opacity-0 transition-opacity group-hover:opacity-100">
      <Button variant="ghost" size="icon-sm"><Pencil className="h-3.5 w-3.5" /></Button>
      <Button variant="ghost" size="icon-sm"><Trash2 className="h-3.5 w-3.5 text-rose-500" /></Button>
    </div>
  );

  return (
    <div>
      <PageHeader
        title="Base de conocimiento"
        description="La fuente de verdad que nutre las respuestas de Nora"
      >
        <Link href="/ia">
          <Button variant="outline" size="sm"><ArrowLeft className="h-4 w-4" /> Volver</Button>
        </Link>
        <Button variant="gradient" size="sm" onClick={() => setOpenNew(true)}>
          <Plus className="h-4 w-4" /> Nuevo artículo
        </Button>
      </PageHeader>

      {/* KPIs */}
      <div className="grid grid-cols-2 gap-4 sm:grid-cols-3 xl:grid-cols-5">
        <KpiCard label="Total artículos" value={totalArticulos} icon={Library} tone="indigo" hint="indexados" />
        <KpiCard label="FAQs" value={FAQS.length} icon={HelpCircle} tone="sky" />
        <KpiCard label="Destinos" value={destinos.length} icon={MapPin} tone="emerald" />
        <KpiCard label="Hoteles" value={hoteles.length} icon={BedDouble} tone="amber" />
        <KpiCard label="Promociones" value={PROMOS.length} icon={Tag} tone="violet" hint="vigentes" />
      </div>

      {/* Filters */}
      <div className="mt-6 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div className="flex flex-wrap gap-1 rounded-lg bg-muted p-1">
          {CATS.map((c) => (
            <button
              key={c.v}
              onClick={() => setCat(c.v)}
              className={`inline-flex items-center gap-1.5 rounded-md px-3 py-1.5 text-sm font-medium transition-all ${
                cat === c.v ? "bg-card text-foreground shadow-sm" : "text-muted-foreground hover:text-foreground"
              }`}
            >
              <c.icon className="h-4 w-4" /> {c.label}
            </button>
          ))}
        </div>
        <div className="relative sm:w-72">
          <Search className="pointer-events-none absolute left-3 top-1/2 size-4 -translate-y-1/2 text-muted-foreground" />
          <Input placeholder="Buscar en la base…" value={q} onChange={(e) => setQ(e.target.value)} className="pl-9" />
        </div>
      </div>

      {/* Content */}
      <div className="mt-5">
        {count === 0 ? (
          <EmptyState
            icon={Search}
            title="Sin resultados"
            description={`No encontramos artículos de ${cat} para "${q}". Probá con otro término o creá uno nuevo.`}
            action={<Button variant="gradient" size="sm" onClick={() => setOpenNew(true)}><Plus className="h-4 w-4" /> Nuevo artículo</Button>}
          />
        ) : cat === "FAQs" ? (
          <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
            {faqs.map((f) => (
              <div key={f.id} className="group rounded-xl border border-border bg-card p-4 shadow-sm transition-shadow hover:shadow-md">
                <div className="flex items-start justify-between gap-2">
                  <div className="flex items-center gap-2">
                    <div className="flex h-7 w-7 items-center justify-center rounded-lg bg-sky-500/12"><HelpCircle className="h-4 w-4 text-sky-500" /></div>
                    <p className="text-sm font-semibold">{f.q}</p>
                  </div>
                  {actions}
                </div>
                <p className="mt-2 text-sm text-muted-foreground">{f.a}</p>
                <div className="mt-3 flex items-center gap-1.5 text-[11px] text-muted-foreground"><Bot className="h-3 w-3 text-indigo-500" /> Usada por Nora</div>
              </div>
            ))}
          </div>
        ) : cat === "Destinos" ? (
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
            {dests.map((d) => (
              <div key={d.id} className="group overflow-hidden rounded-xl border border-border bg-card shadow-sm transition-shadow hover:shadow-md">
                <div className={`flex h-20 items-center justify-between bg-gradient-to-br px-4 ${d.imagen}`}>
                  <span className="text-3xl">{d.emoji}</span>
                  <Badge variant="secondary" className="bg-white/20 text-white">{d.region}</Badge>
                </div>
                <div className="p-4">
                  <div className="flex items-start justify-between gap-2">
                    <div>
                      <p className="text-sm font-semibold">{d.nombre}</p>
                      <p className="text-xs text-muted-foreground">{d.pais}</p>
                    </div>
                    {actions}
                  </div>
                  <div className="mt-3 flex items-center justify-between text-xs">
                    <span className="text-muted-foreground">Desde</span>
                    <span className="font-semibold">{formatCurrency(d.precioDesde)}</span>
                  </div>
                  <div className="mt-1 flex items-center justify-between text-xs">
                    <span className="text-muted-foreground">Consultas</span>
                    <span className="font-medium">{d.consultas}</span>
                  </div>
                </div>
              </div>
            ))}
          </div>
        ) : cat === "Hoteles" ? (
          <div className="grid grid-cols-1 gap-4 md:grid-cols-2 xl:grid-cols-3">
            {hots.map((h) => (
              <div key={h.id} className="group rounded-xl border border-border bg-card p-4 shadow-sm transition-shadow hover:shadow-md">
                <div className="flex items-start justify-between gap-2">
                  <div className="min-w-0">
                    <p className="truncate text-sm font-semibold">{h.nombre}</p>
                    <p className="text-xs text-muted-foreground">{h.destino}</p>
                  </div>
                  {actions}
                </div>
                <div className="mt-2 flex items-center gap-1.5">
                  {Array.from({ length: h.estrellas }).map((_, i) => <Star key={i} className="h-3.5 w-3.5 fill-amber-400 text-amber-400" />)}
                  <Badge variant="outline" className="ml-1">{h.regimen}</Badge>
                </div>
                <div className="mt-3 flex flex-wrap gap-1.5">
                  {h.servicios.slice(0, 4).map((s) => <Badge key={s} variant="slate">{s}</Badge>)}
                </div>
                <div className="mt-3 flex items-center justify-between border-t border-border pt-3 text-xs">
                  <span className="text-muted-foreground">Por noche · ⭐ {h.rating}</span>
                  <span className="font-semibold">{formatCurrency(h.precioNoche)}</span>
                </div>
              </div>
            ))}
          </div>
        ) : cat === "Políticas" ? (
          <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
            {pols.map((p) => (
              <div key={p.id} className="group rounded-xl border border-border bg-card p-4 shadow-sm transition-shadow hover:shadow-md">
                <div className="flex items-start justify-between gap-2">
                  <div className="flex items-center gap-2">
                    <div className="flex h-7 w-7 items-center justify-center rounded-lg bg-indigo-500/12"><FileText className="h-4 w-4 text-indigo-500" /></div>
                    <p className="text-sm font-semibold">{p.titulo}</p>
                  </div>
                  {actions}
                </div>
                <p className="mt-2 text-sm text-muted-foreground">{p.texto}</p>
              </div>
            ))}
          </div>
        ) : (
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-3">
            {promos.map((p) => (
              <div key={p.id} className="group overflow-hidden rounded-xl border border-border bg-card shadow-sm transition-shadow hover:shadow-md">
                <div className="flex items-center justify-between bg-gradient-to-r from-violet-500/15 to-rose-500/15 px-4 py-3">
                  <div className="flex items-center gap-2">
                    <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-gradient-to-br from-violet-500 to-rose-500 text-white"><Tag className="h-4 w-4" /></div>
                    <p className="text-sm font-semibold">{p.titulo}</p>
                  </div>
                  {actions}
                </div>
                <div className="p-4">
                  <p className="text-sm text-muted-foreground">{p.texto}</p>
                  <Badge variant="warning" className="mt-3">{p.vigencia}</Badge>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Nuevo artículo */}
      <Dialog open={openNew} onClose={() => setOpenNew(false)}>
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2"><Sparkles className="h-5 w-5 text-indigo-500" /> Nuevo artículo</DialogTitle>
        </DialogHeader>
        <DialogBody className="space-y-4">
          <div className="space-y-1.5">
            <Label>Categoría</Label>
            <Select defaultValue={cat}>
              {CATS.map((c) => <option key={c.v} value={c.v}>{c.label}</option>)}
            </Select>
          </div>
          <div className="space-y-1.5">
            <Label>Título / Pregunta</Label>
            <Input placeholder="Ej: ¿Cuál es la política de cancelación?" />
          </div>
          <div className="space-y-1.5">
            <Label>Contenido / Respuesta</Label>
            <Textarea placeholder="Escribí la respuesta que usará Nora…" className="min-h-[120px]" />
          </div>
          <div className="rounded-lg border border-border bg-muted/30 p-3 text-xs text-muted-foreground">
            <Bot className="mr-1 inline h-3.5 w-3.5 text-indigo-500" /> Nora indexará este artículo automáticamente y lo usará para responder consultas relacionadas.
          </div>
        </DialogBody>
        <DialogFooter>
          <Button variant="outline" onClick={() => setOpenNew(false)}>Cancelar</Button>
          <Button variant="gradient" onClick={() => setOpenNew(false)}><Save className="h-4 w-4" /> Guardar artículo</Button>
        </DialogFooter>
      </Dialog>
    </div>
  );
}
