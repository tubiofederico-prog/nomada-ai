"use client";

import { useState, useRef, useEffect } from "react";
import Link from "next/link";
import {
  Bot,
  Send,
  ArrowLeft,
  Sparkles,
  RotateCcw,
  MapPin,
  DollarSign,
  CalendarDays,
  Users,
  Gauge,
  Smile,
  Settings,
  Zap,
} from "lucide-react";
import { PageHeader } from "@/components/shared/page-header";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/input";
import { Progress } from "@/components/ui/progress";
import { Avatar } from "@/components/ui/avatar";

interface Msg {
  id: number;
  rol: "lead" | "ia";
  texto: string;
  hora: string;
}

const ahora = () => new Date().toLocaleTimeString("es-AR", { hour: "2-digit", minute: "2-digit" });

const SEED: Msg[] = [
  { id: 1, rol: "ia", texto: "¡Hola! 👋 Soy Nora, tu asesora virtual de Bestway. ¿A qué destino soñás con viajar?", hora: "10:02" },
  { id: 2, rol: "lead", texto: "Hola! Estaba viendo Cancún para fin de año", hora: "10:03" },
  { id: 3, rol: "ia", texto: "¡Excelente elección! 🏝️ Para Cancún tenemos paquetes all inclusive desde USD 1.450 por persona, con aéreo + hotel + traslados. ¿Para cuántas personas y qué fechas estás pensando?", hora: "10:03" },
];

const REPLIES = [
  "¡Genial! Con esos datos te puedo armar una cotización personalizada. ¿Preferís hotel 4★ o 5★?",
  "Perfecto 📅. Para esas fechas tengo disponibilidad en 3 resorts frente al mar. ¿Te interesa régimen all inclusive?",
  "Tené en cuenta que ofrecemos financiación hasta en 12 cuotas sin interés 💳. ¿Querés que incluya la opción en cuotas?",
  "Buenísimo. Te armo una propuesta con 2 alternativas para que compares. ¿A qué email te la envío?",
  "Entiendo, sin problema. ¿Querés que te reserve la tarifa por 48 hs sin cargo mientras lo pensás?",
  "Para asegurarte el mejor precio, esta semana hay una promo de reserva anticipada. ¿Avanzamos con la cotización?",
];

const QUICK = [
  "¿Cuánto sale para 2 personas?",
  "¿Tienen financiación?",
  "¿Incluye los vuelos?",
  "Quiero viajar en diciembre",
  "Necesito hablar con un asesor",
];

const INTENCIONES = [
  "Consulta de precio",
  "Solicitud de cotización",
  "Disponibilidad",
  "Financiación",
  "Derivación a asesor",
];

export default function SimuladorPage() {
  const [mensajes, setMensajes] = useState<Msg[]>(SEED);
  const [input, setInput] = useState("");
  const [typing, setTyping] = useState(false);
  const [replyIdx, setReplyIdx] = useState(0);
  const [intencion, setIntencion] = useState("Consulta de precio");
  const [confianza, setConfianza] = useState(92);
  const scrollRef = useRef<HTMLDivElement>(null);

  // datos extraídos (progresivos)
  const [datos, setDatos] = useState({
    destino: "Cancún",
    presupuesto: "—",
    fechas: "Fin de año",
    viajeros: "—",
  });

  useEffect(() => {
    scrollRef.current?.scrollTo({ top: scrollRef.current.scrollHeight, behavior: "smooth" });
  }, [mensajes, typing]);

  function detectar(texto: string) {
    const t = texto.toLowerCase();
    if (/asesor|humano|persona|llam/.test(t)) { setIntencion("Derivación a asesor"); setConfianza(97); }
    else if (/cuota|financ|pag/.test(t)) { setIntencion("Financiación"); setConfianza(94); }
    else if (/dispon|fecha|diciembre|enero|cuándo/.test(t)) { setIntencion("Disponibilidad"); setConfianza(90); }
    else if (/cotiz|propuesta|presupuesto|precio|sale|cuánto/.test(t)) { setIntencion("Consulta de precio"); setConfianza(93); }
    else { setIntencion(INTENCIONES[Math.floor(Math.random() * INTENCIONES.length)]); setConfianza(85 + Math.floor(Math.random() * 12)); }

    // extracción progresiva
    setDatos((d) => {
      const next = { ...d };
      const num = t.match(/(\d+)\s*(persona|pasajero|viajero|adulto|gente)/);
      if (num) next.viajeros = `${num[1]} viajeros`;
      if (/2 personas|dos personas|pareja|luna de miel/.test(t)) next.viajeros = "2 viajeros";
      const usd = t.match(/(\d[\d.\s]{2,})\s*(usd|dólares|dolares|dolar)/);
      if (usd) next.presupuesto = `USD ${usd[1].trim()}`;
      if (/diciembre|fin de año|navidad/.test(t)) next.fechas = "Diciembre 2026";
      if (/enero|verano/.test(t)) next.fechas = "Enero 2027";
      return next;
    });
  }

  function send(texto: string) {
    const clean = texto.trim();
    if (!clean) return;
    const userMsg: Msg = { id: Date.now(), rol: "lead", texto: clean, hora: ahora() };
    setMensajes((m) => [...m, userMsg]);
    setInput("");
    detectar(clean);
    setTyping(true);
    setTimeout(() => {
      setTyping(false);
      const reply = REPLIES[replyIdx % REPLIES.length];
      setReplyIdx((i) => i + 1);
      setMensajes((m) => [...m, { id: Date.now() + 1, rol: "ia", texto: reply, hora: ahora() }]);
    }, 1100);
  }

  function reset() {
    setMensajes(SEED);
    setReplyIdx(0);
    setIntencion("Consulta de precio");
    setConfianza(92);
    setDatos({ destino: "Cancún", presupuesto: "—", fechas: "Fin de año", viajeros: "—" });
  }

  const sentimiento = confianza > 92 ? { label: "Positivo", variant: "success" as const } : confianza > 88 ? { label: "Neutral", variant: "info" as const } : { label: "Atención", variant: "warning" as const };

  const datosItems = [
    { icon: MapPin, label: "Destino", value: datos.destino },
    { icon: DollarSign, label: "Presupuesto", value: datos.presupuesto },
    { icon: CalendarDays, label: "Fechas", value: datos.fechas },
    { icon: Users, label: "Viajeros", value: datos.viajeros },
  ];

  return (
    <div>
      <PageHeader
        title="Simulador de IA"
        description="Probá una conversación real con Nora y observá el análisis en tiempo real"
      >
        <Link href="/ia">
          <Button variant="outline" size="sm"><ArrowLeft className="h-4 w-4" /> Volver</Button>
        </Link>
        <Button variant="outline" size="sm" onClick={reset}><RotateCcw className="h-4 w-4" /> Reiniciar</Button>
        <Link href="/ia/configuracion">
          <Button variant="gradient" size="sm"><Settings className="h-4 w-4" /> Configurar</Button>
        </Link>
      </PageHeader>

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-3">
        {/* Chat */}
        <div className="flex h-[calc(100vh-220px)] min-h-[560px] flex-col overflow-hidden rounded-xl border border-border bg-card shadow-sm lg:col-span-2">
          {/* header */}
          <div className="flex items-center gap-3 border-b border-border px-5 py-3.5">
            <div className="relative">
              <div className="flex h-10 w-10 items-center justify-center rounded-full bg-gradient-to-br from-indigo-500 to-violet-500 text-white">
                <Bot className="h-5 w-5" />
              </div>
              <span className="absolute -bottom-0.5 -right-0.5 h-3 w-3 rounded-full border-2 border-card bg-emerald-500" />
            </div>
            <div className="min-w-0 flex-1">
              <p className="text-sm font-semibold">Nora · Asistente IA</p>
              <p className="text-xs text-emerald-600 dark:text-emerald-400">En línea · responde al instante</p>
            </div>
            <Badge variant="purple" className="gap-1"><Sparkles className="h-3 w-3" /> Demo</Badge>
          </div>

          {/* messages */}
          <div ref={scrollRef} className="flex-1 space-y-4 overflow-y-auto bg-muted/20 p-5">
            {mensajes.map((m) =>
              m.rol === "ia" ? (
                <div key={m.id} className="flex items-end gap-2">
                  <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-gradient-to-br from-indigo-500 to-violet-500 text-white">
                    <Bot className="h-4 w-4" />
                  </div>
                  <div className="max-w-[78%]">
                    <div className="rounded-2xl rounded-bl-sm border border-indigo-500/20 bg-indigo-500/5 px-4 py-2.5 text-sm">
                      {m.texto}
                    </div>
                    <p className="mt-1 px-1 text-[10px] text-muted-foreground">{m.hora}</p>
                  </div>
                </div>
              ) : (
                <div key={m.id} className="flex items-end justify-end gap-2">
                  <div className="max-w-[78%]">
                    <div className="rounded-2xl rounded-br-sm bg-foreground px-4 py-2.5 text-sm text-background">
                      {m.texto}
                    </div>
                    <p className="mt-1 px-1 text-right text-[10px] text-muted-foreground">{m.hora}</p>
                  </div>
                  <Avatar name="Vos" className="h-8 w-8" color="linear-gradient(135deg,#64748b,#94a3b8)" />
                </div>
              ),
            )}
            {typing && (
              <div className="flex items-end gap-2">
                <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-gradient-to-br from-indigo-500 to-violet-500 text-white">
                  <Bot className="h-4 w-4" />
                </div>
                <div className="rounded-2xl rounded-bl-sm border border-indigo-500/20 bg-indigo-500/5 px-4 py-3">
                  <div className="flex gap-1">
                    <span className="h-1.5 w-1.5 animate-bounce rounded-full bg-indigo-400 [animation-delay:-0.3s]" />
                    <span className="h-1.5 w-1.5 animate-bounce rounded-full bg-indigo-400 [animation-delay:-0.15s]" />
                    <span className="h-1.5 w-1.5 animate-bounce rounded-full bg-indigo-400" />
                  </div>
                </div>
              </div>
            )}
          </div>

          {/* quick replies */}
          <div className="flex flex-wrap gap-2 border-t border-border px-4 pt-3">
            {QUICK.map((q) => (
              <button
                key={q}
                onClick={() => send(q)}
                className="rounded-full border border-border bg-card px-3 py-1 text-xs text-muted-foreground transition-colors hover:border-indigo-400 hover:text-foreground"
              >
                {q}
              </button>
            ))}
          </div>

          {/* input */}
          <div className="flex items-center gap-2 p-4">
            <Input
              placeholder="Escribí un mensaje como si fueras el cliente…"
              value={input}
              onChange={(e) => setInput(e.target.value)}
              onKeyDown={(e) => e.key === "Enter" && send(input)}
            />
            <Button size="icon" variant="gradient" onClick={() => send(input)} disabled={!input.trim()}>
              <Send className="h-4 w-4" />
            </Button>
          </div>
        </div>

        {/* Analysis sidebar */}
        <div className="space-y-4">
          <div className="rounded-xl border border-border bg-card p-5 shadow-sm">
            <div className="flex items-center gap-2">
              <Zap className="h-4 w-4 text-indigo-500" />
              <h3 className="font-semibold">Análisis en tiempo real</h3>
            </div>
            <p className="mt-0.5 text-xs text-muted-foreground">Lo que Nora interpreta de la conversación</p>

            <div className="mt-4">
              <p className="text-xs font-medium text-muted-foreground">Intención detectada</p>
              <Badge variant="purple" className="mt-1.5"><Sparkles className="h-3 w-3" /> {intencion}</Badge>
            </div>

            <div className="mt-4">
              <p className="text-xs font-medium text-muted-foreground">Datos extraídos</p>
              <div className="mt-2 space-y-2">
                {datosItems.map((d) => (
                  <div key={d.label} className="flex items-center gap-2 rounded-lg border border-border bg-muted/30 px-3 py-2">
                    <d.icon className="h-4 w-4 text-indigo-500" />
                    <span className="flex-1 text-xs text-muted-foreground">{d.label}</span>
                    <span className={`text-xs font-medium ${d.value === "—" ? "text-muted-foreground/50" : ""}`}>{d.value}</span>
                  </div>
                ))}
              </div>
            </div>

            <div className="mt-4 flex items-center justify-between">
              <div className="flex items-center gap-1.5 text-xs font-medium text-muted-foreground"><Smile className="h-3.5 w-3.5" /> Sentimiento</div>
              <Badge variant={sentimiento.variant}>{sentimiento.label}</Badge>
            </div>
          </div>

          <div className="rounded-xl border border-border bg-card p-5 shadow-sm">
            <div className="flex items-center gap-2">
              <Gauge className="h-4 w-4 text-indigo-500" />
              <h3 className="font-semibold">Confianza</h3>
            </div>
            <div className="mt-3 flex items-end justify-between">
              <span className="text-4xl font-bold tracking-tight">{confianza}%</span>
              <Badge variant={confianza > 90 ? "success" : "warning"}>{confianza > 90 ? "Alta" : "Media"}</Badge>
            </div>
            <Progress value={confianza} className="mt-3" indicatorClassName="bg-gradient-to-r from-indigo-500 to-violet-500" />
            <p className="mt-2 text-xs text-muted-foreground">Nivel de certeza del modelo sobre la última respuesta generada.</p>
          </div>

          <div className="rounded-xl border border-border bg-gradient-to-br from-indigo-500/5 to-violet-500/5 p-5 text-sm">
            <p className="font-medium">Sugerencia de Nora</p>
            <p className="mt-1 text-muted-foreground">
              {intencion === "Derivación a asesor"
                ? "El cliente pide atención humana. Recomiendo derivar a un asesor senior."
                : datos.viajeros === "—"
                ? "Falta conocer la cantidad de viajeros para cerrar la cotización."
                : "Datos suficientes para enviar una propuesta. Avanzá con el cierre."}
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}
