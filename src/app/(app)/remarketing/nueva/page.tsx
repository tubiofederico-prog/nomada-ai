"use client";

import * as React from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import {
  ArrowLeft,
  ArrowRight,
  Check,
  Users,
  MessageSquareText,
  Send,
  CalendarClock,
  Rocket,
  Smartphone,
  Camera,
  ThumbsUp,
  Mail,
  Filter,
} from "lucide-react";
import { PageHeader, SectionCard } from "@/components/shared/page-header";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Label } from "@/components/ui/label";
import { Select } from "@/components/ui/select";
import { Badge } from "@/components/ui/badge";
import { leads, LEAD_STATUSES, CHANNELS, topDestinos, channelColor, type Channel } from "@/lib/data";
import { formatNumber, formatCurrency, cn } from "@/lib/utils";

const STEPS = [
  { n: 1, label: "Segmento", icon: Users },
  { n: 2, label: "Mensaje", icon: MessageSquareText },
  { n: 3, label: "Canal", icon: Send },
  { n: 4, label: "Programación", icon: CalendarClock },
  { n: 5, label: "Confirmación", icon: Rocket },
];

const CANAL_OPTS: { canal: Channel; icon: React.ElementType; desc: string }[] = [
  { canal: "WhatsApp", icon: Smartphone, desc: "Mensajería directa, máxima apertura" },
  { canal: "Instagram", icon: Camera, desc: "DM a seguidores e interesados" },
  { canal: "Facebook", icon: ThumbsUp, desc: "Messenger y audiencias personalizadas" },
  { canal: "Web", icon: Mail, desc: "Email transaccional y on-site" },
];

const destinosTop = topDestinos(15);

export default function NuevaCampaniaPage() {
  const router = useRouter();
  const [step, setStep] = React.useState(1);
  const [form, setForm] = React.useState({
    nombre: "Campaña sin título",
    estado: "Todos",
    destino: "Todos",
    presupMin: 0,
    presupMax: 12000,
    canalSeg: "Todos",
    mensaje:
      "¡Hola {nombre}! 👋 Tenemos una promo imperdible para {destino} con cuotas sin interés. ¿Querés que te arme una cotización? ✈️",
    canal: "WhatsApp" as Channel,
    cuando: "ahora" as "ahora" | "programar",
    fecha: "2026-06-20",
    hora: "10:00",
    frecuencia: "Única vez",
  });

  const set = <K extends keyof typeof form>(k: K, v: (typeof form)[K]) =>
    setForm((f) => ({ ...f, [k]: v }));

  const audiencia = React.useMemo(
    () =>
      leads.filter((l) => {
        if (form.estado !== "Todos" && l.estado !== form.estado) return false;
        if (form.destino !== "Todos" && l.destino !== form.destino) return false;
        if (form.canalSeg !== "Todos" && l.canal !== form.canalSeg) return false;
        if (l.presupuesto < form.presupMin || l.presupuesto > form.presupMax) return false;
        return true;
      }),
    [form.estado, form.destino, form.canalSeg, form.presupMin, form.presupMax],
  );

  const preview = form.mensaje
    .replace(/{nombre}/g, "Sofía")
    .replace(/{destino}/g, form.destino === "Todos" ? "Cancún" : form.destino);

  const insertVar = (v: string) => set("mensaje", form.mensaje + ` ${v}`);

  const next = () => setStep((s) => Math.min(5, s + 1));
  const back = () => setStep((s) => Math.max(1, s - 1));

  return (
    <div>
      <PageHeader title="Crear campaña" description="Asistente de remarketing en 5 pasos">
        <Link href="/remarketing">
          <Button variant="outline" size="sm">
            <ArrowLeft className="h-4 w-4" /> Cancelar
          </Button>
        </Link>
      </PageHeader>

      {/* Stepper */}
      <div className="mb-6 rounded-xl border border-border bg-card p-5 shadow-sm">
        <div className="flex items-center">
          {STEPS.map((s, i) => {
            const done = step > s.n;
            const current = step === s.n;
            const Icon = s.icon;
            return (
              <React.Fragment key={s.n}>
                <button
                  onClick={() => done && setStep(s.n)}
                  className="flex flex-col items-center gap-1.5 text-center"
                >
                  <span
                    className={cn(
                      "flex h-10 w-10 items-center justify-center rounded-full border-2 transition-colors",
                      done && "border-emerald-500 bg-emerald-500 text-white",
                      current && "border-primary bg-primary text-primary-foreground",
                      !done && !current && "border-border bg-muted text-muted-foreground",
                    )}
                  >
                    {done ? <Check className="h-5 w-5" /> : <Icon className="h-5 w-5" />}
                  </span>
                  <span
                    className={cn(
                      "text-xs font-medium",
                      current ? "text-foreground" : "text-muted-foreground",
                    )}
                  >
                    {s.label}
                  </span>
                </button>
                {i < STEPS.length - 1 && (
                  <div
                    className={cn(
                      "mx-2 mb-5 h-0.5 flex-1 rounded-full transition-colors",
                      step > s.n ? "bg-emerald-500" : "bg-border",
                    )}
                  />
                )}
              </React.Fragment>
            );
          })}
        </div>
      </div>

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-3">
        <div className="lg:col-span-2">
          {/* Paso 1: Segmento */}
          {step === 1 && (
            <SectionCard title="Definí tu audiencia" description="Filtrá tu base para alcanzar al público correcto">
              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                <div>
                  <Label className="mb-1.5 block">Nombre de la campaña</Label>
                  <Input value={form.nombre} onChange={(e) => set("nombre", e.target.value)} />
                </div>
                <div>
                  <Label className="mb-1.5 block">Estado del lead</Label>
                  <Select value={form.estado} onChange={(e) => set("estado", e.target.value)}>
                    <option value="Todos">Todos los estados</option>
                    {LEAD_STATUSES.map((s) => (
                      <option key={s} value={s}>{s}</option>
                    ))}
                  </Select>
                </div>
                <div>
                  <Label className="mb-1.5 block">Destino de interés</Label>
                  <Select value={form.destino} onChange={(e) => set("destino", e.target.value)}>
                    <option value="Todos">Todos los destinos</option>
                    {destinosTop.map((d) => (
                      <option key={d.id} value={d.nombre}>{d.nombre}</option>
                    ))}
                  </Select>
                </div>
                <div>
                  <Label className="mb-1.5 block">Canal de origen</Label>
                  <Select value={form.canalSeg} onChange={(e) => set("canalSeg", e.target.value)}>
                    <option value="Todos">Todos los canales</option>
                    {CHANNELS.map((c) => (
                      <option key={c} value={c}>{c}</option>
                    ))}
                  </Select>
                </div>
                <div>
                  <Label className="mb-1.5 block">Presupuesto mínimo (USD)</Label>
                  <Input
                    type="number"
                    value={form.presupMin}
                    onChange={(e) => set("presupMin", Number(e.target.value))}
                  />
                </div>
                <div>
                  <Label className="mb-1.5 block">Presupuesto máximo (USD)</Label>
                  <Input
                    type="number"
                    value={form.presupMax}
                    onChange={(e) => set("presupMax", Number(e.target.value))}
                  />
                </div>
              </div>
              <div className="mt-5 flex items-center gap-3 rounded-lg border border-primary/30 bg-primary/5 p-4">
                <Filter className="h-5 w-5 text-primary" />
                <div>
                  <p className="text-sm text-muted-foreground">Audiencia estimada</p>
                  <p className="text-2xl font-bold tabular-nums text-primary">
                    {formatNumber(audiencia.length)} leads
                  </p>
                </div>
              </div>
            </SectionCard>
          )}

          {/* Paso 2: Mensaje */}
          {step === 2 && (
            <SectionCard title="Redactá el mensaje" description="Personalizá con variables dinámicas">
              <Label className="mb-1.5 block">Contenido</Label>
              <Textarea
                rows={6}
                value={form.mensaje}
                onChange={(e) => set("mensaje", e.target.value)}
              />
              <div className="mt-3 flex flex-wrap items-center gap-2">
                <span className="text-xs text-muted-foreground">Insertar variable:</span>
                {["{nombre}", "{destino}"].map((v) => (
                  <button
                    key={v}
                    onClick={() => insertVar(v)}
                    className="rounded-full bg-primary/10 px-2.5 py-0.5 text-xs font-medium text-primary transition-colors hover:bg-primary/20"
                  >
                    {v}
                  </button>
                ))}
              </div>
              <div className="mt-5 rounded-xl bg-muted/40 p-4">
                <p className="mb-2 text-xs text-muted-foreground">Vista previa</p>
                <div
                  className="max-w-[85%] rounded-2xl rounded-tl-sm px-3.5 py-2.5 text-sm text-white shadow-sm"
                  style={{ background: channelColor[form.canal] }}
                >
                  {preview}
                </div>
              </div>
            </SectionCard>
          )}

          {/* Paso 3: Canal */}
          {step === 3 && (
            <SectionCard title="Elegí el canal de envío" description="Por dónde llegará tu campaña">
              <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                {CANAL_OPTS.map((o) => {
                  const Icon = o.icon;
                  const sel = form.canal === o.canal;
                  return (
                    <button
                      key={o.canal}
                      onClick={() => set("canal", o.canal)}
                      className={cn(
                        "flex items-start gap-3 rounded-xl border p-4 text-left transition-all",
                        sel ? "border-primary bg-primary/5 ring-2 ring-primary/30" : "border-border hover:bg-accent",
                      )}
                    >
                      <span
                        className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg text-white"
                        style={{ background: channelColor[o.canal] }}
                      >
                        <Icon className="h-5 w-5" />
                      </span>
                      <div className="min-w-0">
                        <p className="font-medium">{o.canal}</p>
                        <p className="text-xs text-muted-foreground">{o.desc}</p>
                      </div>
                      {sel && <Check className="ml-auto h-5 w-5 text-primary" />}
                    </button>
                  );
                })}
              </div>
            </SectionCard>
          )}

          {/* Paso 4: Programación */}
          {step === 4 && (
            <SectionCard title="Programá el envío" description="Definí cuándo y con qué frecuencia">
              <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                <button
                  onClick={() => set("cuando", "ahora")}
                  className={cn(
                    "flex items-center gap-3 rounded-xl border p-4 text-left transition-all",
                    form.cuando === "ahora" ? "border-primary bg-primary/5 ring-2 ring-primary/30" : "border-border hover:bg-accent",
                  )}
                >
                  <Send className="h-5 w-5 text-primary" />
                  <div>
                    <p className="font-medium">Enviar ahora</p>
                    <p className="text-xs text-muted-foreground">El disparo es inmediato</p>
                  </div>
                </button>
                <button
                  onClick={() => set("cuando", "programar")}
                  className={cn(
                    "flex items-center gap-3 rounded-xl border p-4 text-left transition-all",
                    form.cuando === "programar" ? "border-primary bg-primary/5 ring-2 ring-primary/30" : "border-border hover:bg-accent",
                  )}
                >
                  <CalendarClock className="h-5 w-5 text-primary" />
                  <div>
                    <p className="font-medium">Programar</p>
                    <p className="text-xs text-muted-foreground">Elegí fecha y hora</p>
                  </div>
                </button>
              </div>
              {form.cuando === "programar" && (
                <div className="mt-4 grid grid-cols-1 gap-4 sm:grid-cols-2">
                  <div>
                    <Label className="mb-1.5 block">Fecha</Label>
                    <Input type="date" value={form.fecha} onChange={(e) => set("fecha", e.target.value)} />
                  </div>
                  <div>
                    <Label className="mb-1.5 block">Hora</Label>
                    <Input type="time" value={form.hora} onChange={(e) => set("hora", e.target.value)} />
                  </div>
                </div>
              )}
              <div className="mt-4">
                <Label className="mb-1.5 block">Frecuencia</Label>
                <Select value={form.frecuencia} onChange={(e) => set("frecuencia", e.target.value)}>
                  {["Única vez", "Diaria", "Semanal", "Quincenal", "Mensual"].map((f) => (
                    <option key={f} value={f}>{f}</option>
                  ))}
                </Select>
              </div>
            </SectionCard>
          )}

          {/* Paso 5: Confirmación */}
          {step === 5 && (
            <SectionCard title="Revisá y lanzá" description="Confirmá los detalles de tu campaña">
              <dl className="divide-y divide-border text-sm">
                {[
                  ["Nombre", form.nombre],
                  ["Audiencia", `${formatNumber(audiencia.length)} leads`],
                  ["Estado filtrado", form.estado],
                  ["Destino", form.destino],
                  ["Canal de origen", form.canalSeg],
                  ["Presupuesto", `${formatCurrency(form.presupMin)} – ${formatCurrency(form.presupMax)}`],
                  ["Canal de envío", form.canal],
                  ["Programación", form.cuando === "ahora" ? "Enviar ahora" : `${form.fecha} ${form.hora}`],
                  ["Frecuencia", form.frecuencia],
                ].map(([k, v]) => (
                  <div key={k} className="flex items-center justify-between py-2.5">
                    <dt className="text-muted-foreground">{k}</dt>
                    <dd className="font-medium text-right">{v}</dd>
                  </div>
                ))}
              </dl>
              <div className="mt-4 rounded-xl bg-muted/40 p-4">
                <p className="mb-2 text-xs text-muted-foreground">Mensaje</p>
                <div
                  className="max-w-[85%] rounded-2xl rounded-tl-sm px-3.5 py-2.5 text-sm text-white"
                  style={{ background: channelColor[form.canal] }}
                >
                  {preview}
                </div>
              </div>
            </SectionCard>
          )}

          {/* Nav */}
          <div className="mt-4 flex items-center justify-between">
            <Button variant="outline" onClick={back} disabled={step === 1}>
              <ArrowLeft className="h-4 w-4" /> Atrás
            </Button>
            {step < 5 ? (
              <Button variant="gradient" onClick={next}>
                Siguiente <ArrowRight className="h-4 w-4" />
              </Button>
            ) : (
              <Button variant="gradient" onClick={() => router.push("/remarketing")}>
                <Rocket className="h-4 w-4" /> Lanzar campaña
              </Button>
            )}
          </div>
        </div>

        {/* Resumen lateral */}
        <div>
          <SectionCard title="Resumen" description="Estado actual del armado">
            <div className="space-y-3 text-sm">
              <div className="flex items-center justify-between">
                <span className="text-muted-foreground">Audiencia</span>
                <span className="font-semibold tabular-nums">{formatNumber(audiencia.length)}</span>
              </div>
              <div className="flex items-center justify-between">
                <span className="text-muted-foreground">Canal</span>
                <Badge style={{ background: `${channelColor[form.canal]}22` }} className="border-transparent">
                  {form.canal}
                </Badge>
              </div>
              <div className="flex items-center justify-between">
                <span className="text-muted-foreground">Programación</span>
                <span className="font-medium">{form.cuando === "ahora" ? "Ahora" : "Programada"}</span>
              </div>
              <div className="flex items-center justify-between">
                <span className="text-muted-foreground">Paso</span>
                <span className="font-medium">{step} / 5</span>
              </div>
            </div>
            <div
              className="mt-4 max-w-full rounded-2xl rounded-tl-sm px-3.5 py-2.5 text-xs text-white"
              style={{ background: channelColor[form.canal] }}
            >
              {preview}
            </div>
          </SectionCard>
        </div>
      </div>
    </div>
  );
}
