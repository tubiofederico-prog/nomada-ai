"use client";

import { useState } from "react";
import Link from "next/link";
import {
  Bot,
  Save,
  ArrowLeft,
  Sparkles,
  Plus,
  Pencil,
  Trash2,
  ListChecks,
  SlidersHorizontal,
  ShieldAlert,
  Clock,
  MessageSquareReply,
  Moon,
  GripVertical,
} from "lucide-react";
import { PageHeader } from "@/components/shared/page-header";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Switch } from "@/components/ui/switch";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Label } from "@/components/ui/label";
import { Select } from "@/components/ui/select";
import { Tabs, TabsList, TabsTrigger, TabsContent } from "@/components/ui/tabs";
import { Dialog, DialogHeader, DialogTitle, DialogBody, DialogFooter } from "@/components/ui/dialog";
import { vendedores } from "@/lib/data";

const TABS = [
  { v: "personalidad", label: "Personalidad", icon: Sparkles },
  { v: "reglas", label: "Reglas", icon: ListChecks },
  { v: "limites", label: "Límites", icon: SlidersHorizontal },
  { v: "escalamiento", label: "Escalamiento", icon: ShieldAlert },
  { v: "respuestas", label: "Respuestas automáticas", icon: MessageSquareReply },
  { v: "horario", label: "Fuera de horario", icon: Moon },
];

function Slider({ label, value, onChange }: { label: string; value: number; onChange: (v: number) => void }) {
  return (
    <div>
      <div className="mb-1.5 flex items-center justify-between text-sm">
        <span className="font-medium">{label}</span>
        <span className="text-muted-foreground">{value}%</span>
      </div>
      <input
        type="range"
        min={0}
        max={100}
        value={value}
        onChange={(e) => onChange(Number(e.target.value))}
        className="h-2 w-full cursor-pointer appearance-none rounded-full bg-muted accent-indigo-500"
      />
    </div>
  );
}

const TONOS = ["Cercano y amigable", "Profesional", "Entusiasta", "Formal", "Consultivo"];
const IDIOMAS = ["Español (Argentina)", "Español (neutro)", "Portugués", "Inglés", "Multilingüe automático"];

const REGLAS_INICIALES = [
  { id: 1, texto: "Saludar siempre presentándose como Nora", on: true },
  { id: 2, texto: "Ofrecer financiación en cuotas cuando se consulta el precio", on: true },
  { id: 3, texto: "Solicitar fechas y cantidad de viajeros antes de cotizar", on: true },
  { id: 4, texto: "Nunca confirmar disponibilidad sin verificar con un asesor", on: true },
  { id: 5, texto: "Sugerir destinos alternativos si no hay stock", on: false },
  { id: 6, texto: "Pedir el email para enviar la propuesta formal", on: true },
  { id: 7, texto: "No prometer descuentos superiores al 15%", on: true },
];

const RESPUESTAS_INICIALES = [
  { id: 1, titulo: "Saludo inicial", texto: "¡Hola! 👋 Soy Nora, tu asesora virtual de Nómada. ¿A qué destino te gustaría viajar?" },
  { id: 2, titulo: "Consulta de financiación", texto: "Ofrecemos hasta 12 cuotas sin interés con tarjetas seleccionadas 💳. ¿Querés que te arme una cotización?" },
  { id: 3, titulo: "Pedido de fechas", texto: "¡Genial! ¿Para qué fechas estás pensando viajar y cuántas personas serían?" },
  { id: 4, titulo: "Cierre / derivación", texto: "Perfecto, derivo tu consulta a un asesor para cerrar los detalles. ¡En breve te contactan! 🙌" },
];

export default function ConfiguracionIAPage() {
  const [tab, setTab] = useState("personalidad");

  // Personalidad
  const [nombre, setNombre] = useState("Nora");
  const [tono, setTono] = useState(TONOS[0]);
  const [idioma, setIdioma] = useState(IDIOMAS[0]);
  const [prompt, setPrompt] = useState(
    "Sos Nora, la asesora virtual de Nómada AI, una agencia de viajes premium. Tu objetivo es entender la necesidad del cliente, calificar el lead (destino, fechas, viajeros, presupuesto) y avanzar hacia una cotización. Sé cálida, resolutiva y honesta. Nunca inventes precios ni disponibilidad.",
  );
  const [formalidad, setFormalidad] = useState(40);
  const [empatia, setEmpatia] = useState(85);
  const [proactividad, setProactividad] = useState(70);

  // Reglas
  const [reglas, setReglas] = useState(REGLAS_INICIALES);
  const [nuevaRegla, setNuevaRegla] = useState("");

  // Límites
  const [maxMensajes, setMaxMensajes] = useState(15);
  const [horaInicio, setHoraInicio] = useState("09:00");
  const [horaFin, setHoraFin] = useState("21:00");
  const [presupuestoMin, setPresupuestoMin] = useState(2500);
  const [respuestaAuto, setRespuestaAuto] = useState(true);

  // Escalamiento
  const [escalamientos, setEscalamientos] = useState([
    { id: 1, texto: "Cliente solicita hablar con una persona", on: true },
    { id: 2, texto: "Presupuesto supera el umbral configurado", on: true },
    { id: 3, texto: "Sentimiento negativo detectado", on: true },
    { id: 4, texto: "Más de 3 preguntas sin resolver", on: false },
    { id: 5, texto: "Reclamo o queja sobre una reserva", on: true },
  ]);
  const [vendedorDefault, setVendedorDefault] = useState(vendedores[0].id);

  // Respuestas
  const [respuestas, setRespuestas] = useState(RESPUESTAS_INICIALES);
  const [editando, setEditando] = useState<(typeof RESPUESTAS_INICIALES)[number] | null>(null);

  // Fuera de horario
  const [mensajeFuera, setMensajeFuera] = useState(
    "¡Gracias por escribirnos! 🌙 En este momento nuestro equipo está fuera de horario, pero Nora ya tomó nota de tu consulta. Te responderemos a primera hora. Mientras tanto, contame a qué destino querés viajar.",
  );
  const dias = ["Lun", "Mar", "Mié", "Jue", "Vie", "Sáb", "Dom"];
  const [diasActivos, setDiasActivos] = useState<Record<string, boolean>>({
    Lun: true, Mar: true, Mié: true, Jue: true, Vie: true, Sáb: true, Dom: false,
  });

  function addRegla() {
    if (!nuevaRegla.trim()) return;
    setReglas((r) => [...r, { id: Date.now(), texto: nuevaRegla.trim(), on: true }]);
    setNuevaRegla("");
  }

  return (
    <div>
      <PageHeader
        title="Configuración de la IA"
        description="Definí la personalidad, reglas y comportamiento de Nora"
      >
        <Link href="/ia">
          <Button variant="outline" size="sm"><ArrowLeft className="h-4 w-4" /> Volver</Button>
        </Link>
        <Link href="/ia/simulador">
          <Button variant="outline" size="sm"><Bot className="h-4 w-4" /> Probar en simulador</Button>
        </Link>
      </PageHeader>

      <Tabs value={tab} onValueChange={setTab}>
        <TabsList className="flex h-auto w-full flex-wrap justify-start gap-1">
          {TABS.map((t) => (
            <TabsTrigger key={t.v} value={t.v}>
              <t.icon className="h-4 w-4" /> {t.label}
            </TabsTrigger>
          ))}
        </TabsList>

        {/* PERSONALIDAD */}
        <TabsContent value="personalidad">
          <div className="grid grid-cols-1 gap-6 lg:grid-cols-3">
            <div className="space-y-5 rounded-xl border border-border bg-card p-5 shadow-sm lg:col-span-2">
              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                <div className="space-y-1.5">
                  <Label htmlFor="nombre">Nombre del asistente</Label>
                  <Input id="nombre" value={nombre} onChange={(e) => setNombre(e.target.value)} />
                </div>
                <div className="space-y-1.5">
                  <Label htmlFor="idioma">Idioma principal</Label>
                  <Select id="idioma" value={idioma} onChange={(e) => setIdioma(e.target.value)}>
                    {IDIOMAS.map((i) => <option key={i}>{i}</option>)}
                  </Select>
                </div>
              </div>
              <div className="space-y-1.5">
                <Label htmlFor="tono">Tono de comunicación</Label>
                <Select id="tono" value={tono} onChange={(e) => setTono(e.target.value)}>
                  {TONOS.map((t) => <option key={t}>{t}</option>)}
                </Select>
              </div>
              <div className="space-y-1.5">
                <Label htmlFor="prompt">Instrucción de sistema / descripción</Label>
                <Textarea id="prompt" value={prompt} onChange={(e) => setPrompt(e.target.value)} className="min-h-[140px]" />
                <p className="text-xs text-muted-foreground">Definí cómo se comporta y qué objetivo persigue Nora en cada conversación.</p>
              </div>
              <div className="space-y-4 rounded-lg border border-border bg-muted/30 p-4">
                <p className="text-sm font-medium">Persona</p>
                <Slider label="Formalidad" value={formalidad} onChange={setFormalidad} />
                <Slider label="Empatía" value={empatia} onChange={setEmpatia} />
                <Slider label="Proactividad" value={proactividad} onChange={setProactividad} />
              </div>
            </div>

            <div className="rounded-xl border border-border bg-card p-5 shadow-sm">
              <p className="text-sm font-medium text-muted-foreground">Vista previa</p>
              <div className="mt-4 flex items-center gap-3">
                <div className="flex h-12 w-12 items-center justify-center rounded-full bg-gradient-to-br from-indigo-500 to-violet-500 text-white">
                  <Bot className="h-6 w-6" />
                </div>
                <div>
                  <p className="font-semibold">{nombre}</p>
                  <Badge variant="purple" className="mt-0.5">{tono}</Badge>
                </div>
              </div>
              <div className="mt-4 rounded-2xl rounded-tl-sm border border-border bg-muted/40 p-3 text-sm">
                ¡Hola! 👋 Soy {nombre}, tu asesora virtual de Nómada. Contame, ¿a qué destino soñás con viajar?
              </div>
              <div className="mt-4 space-y-2 text-xs text-muted-foreground">
                <div className="flex justify-between"><span>Idioma</span><span className="font-medium text-foreground">{idioma}</span></div>
                <div className="flex justify-between"><span>Empatía</span><span className="font-medium text-foreground">{empatia}%</span></div>
                <div className="flex justify-between"><span>Proactividad</span><span className="font-medium text-foreground">{proactividad}%</span></div>
              </div>
            </div>
          </div>
        </TabsContent>

        {/* REGLAS */}
        <TabsContent value="reglas">
          <div className="rounded-xl border border-border bg-card shadow-sm">
            <div className="flex flex-col gap-2 border-b border-border p-5 sm:flex-row">
              <Input
                placeholder="Escribí una nueva regla de comportamiento…"
                value={nuevaRegla}
                onChange={(e) => setNuevaRegla(e.target.value)}
                onKeyDown={(e) => e.key === "Enter" && addRegla()}
              />
              <Button onClick={addRegla} className="shrink-0"><Plus className="h-4 w-4" /> Agregar regla</Button>
            </div>
            <div className="divide-y divide-border">
              {reglas.map((r) => (
                <div key={r.id} className="flex items-center gap-3 px-5 py-3">
                  <GripVertical className="h-4 w-4 shrink-0 text-muted-foreground/50" />
                  <p className={`flex-1 text-sm ${r.on ? "" : "text-muted-foreground line-through"}`}>{r.texto}</p>
                  <Switch checked={r.on} onCheckedChange={(v) => setReglas((arr) => arr.map((x) => (x.id === r.id ? { ...x, on: v } : x)))} />
                  <Button variant="ghost" size="icon-sm" onClick={() => setReglas((arr) => arr.filter((x) => x.id !== r.id))}>
                    <Trash2 className="h-4 w-4 text-rose-500" />
                  </Button>
                </div>
              ))}
            </div>
          </div>
        </TabsContent>

        {/* LÍMITES */}
        <TabsContent value="limites">
          <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
            <div className="space-y-5 rounded-xl border border-border bg-card p-5 shadow-sm">
              <div className="space-y-1.5">
                <Label>Máximo de mensajes por conversación</Label>
                <Input type="number" value={maxMensajes} onChange={(e) => setMaxMensajes(Number(e.target.value))} />
                <p className="text-xs text-muted-foreground">Tras este límite, Nora deriva la conversación a un asesor.</p>
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div className="space-y-1.5">
                  <Label className="flex items-center gap-1.5"><Clock className="h-3.5 w-3.5" /> Horario desde</Label>
                  <Input type="time" value={horaInicio} onChange={(e) => setHoraInicio(e.target.value)} />
                </div>
                <div className="space-y-1.5">
                  <Label className="flex items-center gap-1.5"><Clock className="h-3.5 w-3.5" /> Horario hasta</Label>
                  <Input type="time" value={horaFin} onChange={(e) => setHoraFin(e.target.value)} />
                </div>
              </div>
              <div className="space-y-1.5">
                <Label>Presupuesto mínimo para derivar (USD)</Label>
                <Input type="number" value={presupuestoMin} onChange={(e) => setPresupuestoMin(Number(e.target.value))} />
                <p className="text-xs text-muted-foreground">Leads con presupuesto superior se asignan directamente a un asesor senior.</p>
              </div>
            </div>
            <div className="space-y-4 rounded-xl border border-border bg-card p-5 shadow-sm">
              <div className="flex items-center justify-between rounded-lg border border-border bg-muted/30 p-4">
                <div>
                  <p className="text-sm font-medium">Respuesta automática 24/7</p>
                  <p className="text-xs text-muted-foreground">Nora responde instantáneamente todo el día.</p>
                </div>
                <Switch checked={respuestaAuto} onCheckedChange={setRespuestaAuto} />
              </div>
              <div className="rounded-lg border border-border bg-gradient-to-br from-indigo-500/5 to-violet-500/5 p-4 text-sm">
                <p className="font-medium">Resumen de límites</p>
                <ul className="mt-2 space-y-1 text-muted-foreground">
                  <li>· Hasta <span className="font-medium text-foreground">{maxMensajes}</span> mensajes por chat</li>
                  <li>· Atención de <span className="font-medium text-foreground">{horaInicio}</span> a <span className="font-medium text-foreground">{horaFin}</span></li>
                  <li>· Deriva si supera <span className="font-medium text-foreground">USD {presupuestoMin.toLocaleString("es-AR")}</span></li>
                  <li>· Respuesta auto: <span className="font-medium text-foreground">{respuestaAuto ? "activa" : "inactiva"}</span></li>
                </ul>
              </div>
            </div>
          </div>
        </TabsContent>

        {/* ESCALAMIENTO */}
        <TabsContent value="escalamiento">
          <div className="grid grid-cols-1 gap-6 lg:grid-cols-3">
            <div className="rounded-xl border border-border bg-card shadow-sm lg:col-span-2">
              <div className="border-b border-border px-5 py-4">
                <h3 className="font-semibold">Condiciones de derivación a humano</h3>
                <p className="text-xs text-muted-foreground">Cuándo Nora debe escalar la conversación a un asesor.</p>
              </div>
              <div className="divide-y divide-border">
                {escalamientos.map((e) => (
                  <div key={e.id} className="flex items-center gap-3 px-5 py-3">
                    <ShieldAlert className="h-4 w-4 shrink-0 text-amber-500" />
                    <p className="flex-1 text-sm">{e.texto}</p>
                    <Switch checked={e.on} onCheckedChange={(v) => setEscalamientos((arr) => arr.map((x) => (x.id === e.id ? { ...x, on: v } : x)))} />
                  </div>
                ))}
              </div>
            </div>
            <div className="space-y-4 rounded-xl border border-border bg-card p-5 shadow-sm">
              <div className="space-y-1.5">
                <Label>Asesor por defecto</Label>
                <Select value={vendedorDefault} onChange={(e) => setVendedorDefault(e.target.value)}>
                  {vendedores.map((v) => <option key={v.id} value={v.id}>{v.nombre} — {v.rol}</option>)}
                </Select>
                <p className="text-xs text-muted-foreground">Recibe las conversaciones escaladas si no hay regla de asignación específica.</p>
              </div>
              <div className="rounded-lg border border-border bg-muted/30 p-4 text-sm">
                <p className="font-medium">Reglas activas</p>
                <p className="mt-1 text-2xl font-bold">{escalamientos.filter((e) => e.on).length}<span className="text-base font-normal text-muted-foreground"> / {escalamientos.length}</span></p>
              </div>
            </div>
          </div>
        </TabsContent>

        {/* RESPUESTAS */}
        <TabsContent value="respuestas">
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            {respuestas.map((r) => (
              <div key={r.id} className="flex flex-col rounded-xl border border-border bg-card p-4 shadow-sm">
                <div className="flex items-start justify-between gap-2">
                  <Badge variant="info">{r.titulo}</Badge>
                  <div className="flex gap-1">
                    <Button variant="ghost" size="icon-sm" onClick={() => setEditando(r)}><Pencil className="h-3.5 w-3.5" /></Button>
                    <Button variant="ghost" size="icon-sm" onClick={() => setRespuestas((arr) => arr.filter((x) => x.id !== r.id))}><Trash2 className="h-3.5 w-3.5 text-rose-500" /></Button>
                  </div>
                </div>
                <p className="mt-3 flex-1 text-sm text-muted-foreground">{r.texto}</p>
              </div>
            ))}
            <button
              onClick={() => setEditando({ id: Date.now(), titulo: "Nueva respuesta", texto: "" })}
              className="flex min-h-[120px] flex-col items-center justify-center gap-2 rounded-xl border border-dashed border-border bg-card/50 text-sm text-muted-foreground transition-colors hover:border-indigo-400 hover:text-foreground"
            >
              <Plus className="h-5 w-5" /> Agregar respuesta automática
            </button>
          </div>
        </TabsContent>

        {/* FUERA DE HORARIO */}
        <TabsContent value="horario">
          <div className="grid grid-cols-1 gap-6 lg:grid-cols-3">
            <div className="space-y-4 rounded-xl border border-border bg-card p-5 shadow-sm lg:col-span-2">
              <div className="space-y-1.5">
                <Label className="flex items-center gap-1.5"><Moon className="h-3.5 w-3.5" /> Mensaje fuera de horario</Label>
                <Textarea value={mensajeFuera} onChange={(e) => setMensajeFuera(e.target.value)} className="min-h-[120px]" />
              </div>
              <div>
                <Label className="mb-2 block">Días de atención</Label>
                <div className="flex flex-wrap gap-2">
                  {dias.map((d) => (
                    <button
                      key={d}
                      onClick={() => setDiasActivos((s) => ({ ...s, [d]: !s[d] }))}
                      className={`rounded-lg border px-3 py-1.5 text-sm font-medium transition-colors ${
                        diasActivos[d] ? "border-indigo-400 bg-indigo-500/10 text-indigo-600 dark:text-indigo-400" : "border-border text-muted-foreground"
                      }`}
                    >
                      {d}
                    </button>
                  ))}
                </div>
              </div>
            </div>
            <div className="rounded-xl border border-border bg-card p-5 shadow-sm">
              <p className="text-sm font-medium text-muted-foreground">Vista previa</p>
              <div className="mt-4 flex items-center gap-2 text-xs text-muted-foreground">
                <Bot className="h-4 w-4 text-indigo-500" /> {nombre} · fuera de horario
              </div>
              <div className="mt-2 rounded-2xl rounded-tl-sm border border-border bg-muted/40 p-3 text-sm">{mensajeFuera}</div>
            </div>
          </div>
        </TabsContent>
      </Tabs>

      {/* Sticky save */}
      <div className="sticky bottom-0 z-40 -mx-4 mt-6 border-t border-border bg-card/80 px-4 py-3 backdrop-blur md:-mx-6 md:px-6 lg:-mx-8 lg:px-8">
        <div className="flex items-center justify-between gap-3">
          <p className="hidden text-sm text-muted-foreground sm:block">Los cambios se aplican a todas las conversaciones nuevas de Nora.</p>
          <div className="flex w-full justify-end gap-2 sm:w-auto">
            <Link href="/ia"><Button variant="outline">Cancelar</Button></Link>
            <Button variant="gradient"><Save className="h-4 w-4" /> Guardar cambios</Button>
          </div>
        </div>
      </div>

      {/* Edit response dialog */}
      <Dialog open={!!editando} onClose={() => setEditando(null)}>
        <DialogHeader><DialogTitle>Editar respuesta automática</DialogTitle></DialogHeader>
        <DialogBody className="space-y-4">
          <div className="space-y-1.5">
            <Label>Título</Label>
            <Input value={editando?.titulo ?? ""} onChange={(e) => setEditando((x) => (x ? { ...x, titulo: e.target.value } : x))} />
          </div>
          <div className="space-y-1.5">
            <Label>Mensaje</Label>
            <Textarea value={editando?.texto ?? ""} onChange={(e) => setEditando((x) => (x ? { ...x, texto: e.target.value } : x))} className="min-h-[120px]" />
          </div>
        </DialogBody>
        <DialogFooter>
          <Button variant="outline" onClick={() => setEditando(null)}>Cancelar</Button>
          <Button
            variant="gradient"
            onClick={() => {
              if (!editando) return;
              setRespuestas((arr) =>
                arr.some((x) => x.id === editando.id) ? arr.map((x) => (x.id === editando.id ? editando : x)) : [...arr, editando],
              );
              setEditando(null);
            }}
          >
            <Save className="h-4 w-4" /> Guardar
          </Button>
        </DialogFooter>
      </Dialog>
    </div>
  );
}
