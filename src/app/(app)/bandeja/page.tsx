"use client";

import { useMemo, useState } from "react";
import Link from "next/link";
import {
  Search,
  MessageCircle,
  Camera,
  ThumbsUp,
  Bot,
  Send,
  Paperclip,
  Smile,
  Sparkles,
  Tag,
  UserPlus,
  CheckCircle2,
  ExternalLink,
  Inbox,
  Phone,
  Mail,
  MapPin,
  DollarSign,
  Users,
  Calendar,
  Plus,
  CalendarPlus,
} from "lucide-react";
import { PageHeader } from "@/components/shared/page-header";
import { EmptyState } from "@/components/shared/empty-state";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Avatar } from "@/components/ui/avatar";
import { Badge } from "@/components/ui/badge";
import { Progress } from "@/components/ui/progress";
import { Separator } from "@/components/ui/separator";
import { StatusBadge, ChannelBadge } from "@/components/shared/status-badge";
import {
  conversaciones as conversacionesData,
  getLead,
  channelColor,
  type Conversacion,
  type Mensaje,
  type Channel,
} from "@/lib/data";
import { cn, formatCurrency, formatDate, relativeTime, initials } from "@/lib/utils";

// ----------------------------------------------------------------------------
// Helpers de canal
// ----------------------------------------------------------------------------
const channelIcon: Record<string, typeof MessageCircle> = {
  WhatsApp: MessageCircle,
  Instagram: Camera,
  Facebook: ThumbsUp,
  Web: MessageCircle,
  Referido: MessageCircle,
};

type CanalFiltro = "Todos" | "WhatsApp" | "Instagram" | "Facebook";
const CANALES_TAB: { key: CanalFiltro; label: string }[] = [
  { key: "Todos", label: "Todos" },
  { key: "WhatsApp", label: "WhatsApp" },
  { key: "Instagram", label: "Instagram" },
  { key: "Facebook", label: "Facebook" },
];

const ESTADOS = ["Todos", "Abierta", "Pendiente", "Resuelta", "Derivada"] as const;

function ChannelGlyph({ canal, className }: { canal: Channel; className?: string }) {
  const Icon = channelIcon[canal] ?? MessageCircle;
  return (
    <span
      className={cn(
        "flex h-5 w-5 shrink-0 items-center justify-center rounded-full text-white",
        className,
      )}
      style={{ background: channelColor[canal] }}
    >
      <Icon className="h-3 w-3" />
    </span>
  );
}

export default function BandejaPage() {
  // Estado local: copia mutable de las conversaciones (para appendear mensajes)
  const [convs, setConvs] = useState<Conversacion[]>(() =>
    conversacionesData.slice(0, 60).map((c) => ({ ...c, mensajes: [...c.mensajes] })),
  );
  const [selectedId, setSelectedId] = useState<string>(convs[0]?.id ?? "");
  const [query, setQuery] = useState("");
  const [canalFiltro, setCanalFiltro] = useState<CanalFiltro>("Todos");
  const [estadoFiltro, setEstadoFiltro] = useState<(typeof ESTADOS)[number]>("Todos");
  const [draft, setDraft] = useState("");

  const totalNoLeidos = useMemo(
    () => convs.reduce((a, c) => a + c.noLeidos, 0),
    [convs],
  );

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return convs.filter((c) => {
      if (canalFiltro !== "Todos" && c.canal !== canalFiltro) return false;
      if (estadoFiltro !== "Todos" && c.estado !== estadoFiltro) return false;
      if (q) {
        return (
          c.lead.toLowerCase().includes(q) ||
          c.ultimoMensaje.toLowerCase().includes(q) ||
          c.etiquetas.some((e) => e.toLowerCase().includes(q))
        );
      }
      return true;
    });
  }, [convs, query, canalFiltro, estadoFiltro]);

  const active = convs.find((c) => c.id === selectedId);
  const lead = active ? getLead(active.leadId) : undefined;

  function selectConv(id: string) {
    setSelectedId(id);
    // marcar como leído
    setConvs((prev) => prev.map((c) => (c.id === id ? { ...c, noLeidos: 0 } : c)));
  }

  function enviar() {
    const texto = draft.trim();
    if (!texto || !active) return;
    const nuevo: Mensaje = {
      id: `msg-local-${active.id}-${active.mensajes.length}`,
      rol: "agente",
      texto,
      hora: new Date().toISOString(),
    };
    setConvs((prev) =>
      prev.map((c) =>
        c.id === active.id
          ? {
              ...c,
              mensajes: [...c.mensajes, nuevo],
              ultimoMensaje: texto,
              ultimaActividad: nuevo.hora,
              estado: c.estado === "Resuelta" ? "Abierta" : c.estado,
            }
          : c,
      ),
    );
    setDraft("");
  }

  function resolver() {
    if (!active) return;
    setConvs((prev) =>
      prev.map((c) => (c.id === active.id ? { ...c, estado: "Resuelta" } : c)),
    );
  }

  return (
    <div>
      <PageHeader
        title="Bandeja Unificada"
        description="Omnicanal · todas tus conversaciones de WhatsApp, Instagram y Facebook en un solo lugar"
      >
        <Button variant="outline" size="sm">
          <Bot className="h-4 w-4" /> Reglas de IA
        </Button>
        <Button size="sm" variant="gradient">
          <Sparkles className="h-4 w-4" /> Nora Copilot
        </Button>
      </PageHeader>

      <div className="grid h-[calc(100vh-9rem)] grid-cols-1 overflow-hidden rounded-xl border border-border bg-card lg:grid-cols-[320px_1fr] xl:grid-cols-[320px_1fr_320px]">
        {/* ================= LEFT: lista ================= */}
        <aside
          className={cn(
            "flex min-h-0 flex-col border-border lg:border-r",
            active ? "hidden lg:flex" : "flex",
          )}
        >
          {/* header lista */}
          <div className="shrink-0 border-b border-border p-3">
            <div className="mb-3 flex items-center justify-between">
              <div className="flex items-center gap-2">
                <Inbox className="h-4 w-4 text-muted-foreground" />
                <h2 className="text-sm font-semibold">Bandeja</h2>
              </div>
              <Badge variant="info" className="tabular-nums">
                {totalNoLeidos} sin leer
              </Badge>
            </div>
            <div className="relative">
              <Search className="pointer-events-none absolute left-2.5 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
              <Input
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder="Buscar conversaciones…"
                className="pl-8"
              />
            </div>
            {/* tabs canal */}
            <div className="mt-3 flex gap-1 rounded-lg bg-muted p-1">
              {CANALES_TAB.map((t) => (
                <button
                  key={t.key}
                  onClick={() => setCanalFiltro(t.key)}
                  className={cn(
                    "flex-1 rounded-md px-2 py-1 text-xs font-medium transition-colors",
                    canalFiltro === t.key
                      ? "bg-card text-foreground shadow-sm"
                      : "text-muted-foreground hover:text-foreground",
                  )}
                >
                  {t.label}
                </button>
              ))}
            </div>
            {/* estado pills */}
            <div className="mt-2 flex flex-wrap gap-1">
              {ESTADOS.map((e) => (
                <button
                  key={e}
                  onClick={() => setEstadoFiltro(e)}
                  className={cn(
                    "rounded-full border px-2.5 py-0.5 text-[11px] font-medium transition-colors",
                    estadoFiltro === e
                      ? "border-indigo-500 bg-indigo-500/10 text-indigo-600 dark:text-indigo-300"
                      : "border-border text-muted-foreground hover:bg-muted",
                  )}
                >
                  {e}
                </button>
              ))}
            </div>
          </div>

          {/* lista scrollable */}
          <div className="min-h-0 flex-1 overflow-y-auto">
            {filtered.length === 0 ? (
              <div className="p-6">
                <EmptyState
                  icon={Search}
                  title="Sin resultados"
                  description="Probá con otros filtros o términos de búsqueda."
                />
              </div>
            ) : (
              filtered.map((c) => {
                const cLead = getLead(c.leadId);
                const selected = c.id === selectedId;
                return (
                  <button
                    key={c.id}
                    onClick={() => selectConv(c.id)}
                    className={cn(
                      "flex w-full items-start gap-3 border-b border-border/60 px-3 py-3 text-left transition-colors",
                      selected
                        ? "bg-indigo-500/10"
                        : "hover:bg-muted/60",
                    )}
                  >
                    <div className="relative">
                      <Avatar name={c.lead} color={cLead?.score && cLead.score > 70 ? "linear-gradient(135deg,#6366f1,#a855f7)" : undefined} />
                      <span className="absolute -bottom-0.5 -right-0.5 rounded-full ring-2 ring-card">
                        <ChannelGlyph canal={c.canal} />
                      </span>
                    </div>
                    <div className="min-w-0 flex-1">
                      <div className="flex items-center gap-1.5">
                        <p className="truncate text-sm font-medium">{c.lead}</p>
                        {c.asignado === "IA" && (
                          <span className="flex items-center gap-0.5 rounded bg-violet-500/15 px-1 py-px text-[9px] font-semibold text-violet-600 dark:text-violet-300">
                            <Bot className="h-2.5 w-2.5" /> IA
                          </span>
                        )}
                        <span className="ml-auto shrink-0 text-[10px] text-muted-foreground">
                          {relativeTime(c.ultimaActividad)}
                        </span>
                      </div>
                      <p className="mt-0.5 truncate text-xs text-muted-foreground">
                        {c.ultimoMensaje}
                      </p>
                      <div className="mt-1 flex items-center gap-1.5">
                        <span
                          className={cn(
                            "inline-block h-1.5 w-1.5 rounded-full",
                            c.estado === "Abierta" && "bg-emerald-500",
                            c.estado === "Pendiente" && "bg-amber-500",
                            c.estado === "Resuelta" && "bg-slate-400",
                            c.estado === "Derivada" && "bg-sky-500",
                          )}
                        />
                        <span className="text-[10px] text-muted-foreground">{c.estado}</span>
                        {c.noLeidos > 0 && (
                          <span className="ml-auto flex h-4 min-w-4 items-center justify-center rounded-full bg-indigo-600 px-1 text-[10px] font-semibold text-white">
                            {c.noLeidos}
                          </span>
                        )}
                      </div>
                    </div>
                  </button>
                );
              })
            )}
          </div>
        </aside>

        {/* ================= CENTER: conversación ================= */}
        <section
          className={cn(
            "flex min-h-0 min-w-0 flex-col",
            active ? "flex" : "hidden lg:flex",
          )}
        >
          {!active ? (
            <div className="flex flex-1 items-center justify-center p-6">
              <EmptyState
                icon={Inbox}
                title="Seleccioná una conversación"
                description="Elegí un chat de la lista para ver el historial y responder."
              />
            </div>
          ) : (
            <>
              {/* header conversación */}
              <div className="shrink-0 border-b border-border px-4 py-3">
                <div className="flex items-center gap-3">
                  <button
                    onClick={() => setSelectedId("")}
                    className="text-muted-foreground hover:text-foreground lg:hidden"
                    aria-label="Volver"
                  >
                    ←
                  </button>
                  <Avatar name={active.lead} />
                  <div className="min-w-0 flex-1">
                    <div className="flex items-center gap-2">
                      <p className="truncate text-sm font-semibold">{active.lead}</p>
                      <ChannelBadge channel={active.canal} />
                      <Badge variant="outline" className="gap-1 text-[10px]">
                        {active.asignado === "IA" ? (
                          <>
                            <Bot className="h-3 w-3" /> Nora IA
                          </>
                        ) : (
                          active.asignado
                        )}
                      </Badge>
                    </div>
                    <p className="mt-0.5 text-xs text-muted-foreground">
                      {active.estado} · {active.intencion}
                    </p>
                  </div>
                  <div className="flex items-center gap-1.5">
                    <Button variant="outline" size="sm">
                      <UserPlus className="h-4 w-4" /> Asignar
                    </Button>
                    <Button variant="outline" size="sm">
                      <Tag className="h-4 w-4" /> Etiquetas
                    </Button>
                    <Button variant="outline" size="sm" onClick={resolver}>
                      <CheckCircle2 className="h-4 w-4" /> Resolver
                    </Button>
                    <Link href={`/leads/${active.leadId}`}>
                      <Button size="sm" variant="gradient">
                        <ExternalLink className="h-4 w-4" /> Ver lead
                      </Button>
                    </Link>
                  </div>
                </div>
                {active.etiquetas.length > 0 && (
                  <div className="mt-2 flex flex-wrap gap-1">
                    {active.etiquetas.map((e) => (
                      <Badge key={e} variant="secondary" className="text-[10px]">
                        <Tag className="mr-0.5 h-2.5 w-2.5" /> {e}
                      </Badge>
                    ))}
                  </div>
                )}
              </div>

              {/* thread scrollable */}
              <div className="min-h-0 flex-1 space-y-3 overflow-y-auto bg-muted/30 px-4 py-4">
                {active.mensajes.map((m) => {
                  const mine = m.rol === "ia" || m.rol === "agente";
                  return (
                    <div
                      key={m.id}
                      className={cn("flex", mine ? "justify-end" : "justify-start")}
                    >
                      <div
                        className={cn(
                          "max-w-[78%] rounded-2xl px-3.5 py-2 text-sm shadow-sm",
                          m.rol === "lead" &&
                            "rounded-bl-sm bg-card text-foreground ring-1 ring-border",
                          m.rol === "ia" &&
                            "rounded-br-sm bg-violet-500/10 text-foreground ring-1 ring-violet-500/30",
                          m.rol === "agente" &&
                            "rounded-br-sm bg-indigo-600 text-white",
                        )}
                      >
                        {m.rol === "ia" && (
                          <span className="mb-1 flex items-center gap-1 text-[10px] font-semibold text-violet-600 dark:text-violet-300">
                            <Bot className="h-3 w-3" /> Nora IA
                          </span>
                        )}
                        <p className="whitespace-pre-wrap leading-relaxed">{m.texto}</p>
                        <p
                          className={cn(
                            "mt-1 text-[10px]",
                            m.rol === "agente"
                              ? "text-indigo-100/80"
                              : "text-muted-foreground",
                          )}
                        >
                          {relativeTime(m.hora)}
                        </p>
                      </div>
                    </div>
                  );
                })}
              </div>

              {/* composer */}
              <div className="shrink-0 border-t border-border p-3">
                <div className="mb-2 flex items-center gap-2">
                  <button className="flex items-center gap-1 rounded-full border border-violet-500/40 bg-violet-500/10 px-2.5 py-1 text-[11px] font-medium text-violet-600 transition-colors hover:bg-violet-500/20 dark:text-violet-300">
                    <Sparkles className="h-3 w-3" /> Sugerencia IA
                  </button>
                  <span className="text-[10px] text-muted-foreground">
                    Respondés como agente humano
                  </span>
                </div>
                <div className="rounded-lg border border-input bg-card focus-within:border-ring focus-within:ring-2 focus-within:ring-ring/40">
                  <Textarea
                    value={draft}
                    onChange={(e) => setDraft(e.target.value)}
                    onKeyDown={(e) => {
                      if (e.key === "Enter" && !e.shiftKey) {
                        e.preventDefault();
                        enviar();
                      }
                    }}
                    placeholder="Escribí un mensaje… (Enter para enviar)"
                    className="min-h-[60px] resize-none border-0 bg-transparent shadow-none focus-visible:ring-0"
                  />
                  <div className="flex items-center justify-between border-t border-border px-2 py-1.5">
                    <div className="flex items-center gap-1">
                      <Button variant="ghost" size="icon-sm" aria-label="Adjuntar">
                        <Paperclip className="h-4 w-4" />
                      </Button>
                      <Button variant="ghost" size="icon-sm" aria-label="Emoji">
                        <Smile className="h-4 w-4" />
                      </Button>
                    </div>
                    <Button size="sm" onClick={enviar} disabled={!draft.trim()}>
                      <Send className="h-4 w-4" /> Enviar
                    </Button>
                  </div>
                </div>
              </div>
            </>
          )}
        </section>

        {/* ================= RIGHT: contexto lead ================= */}
        <aside className="hidden min-h-0 flex-col overflow-y-auto border-l border-border xl:flex">
          {!active || !lead ? (
            <div className="flex flex-1 items-center justify-center p-6">
              <p className="text-center text-xs text-muted-foreground">
                Sin contexto de lead
              </p>
            </div>
          ) : (
            <div className="space-y-5 p-4">
              {/* identidad */}
              <div className="flex flex-col items-center text-center">
                <Avatar name={lead.nombre} className="h-16 w-16 text-base" />
                <p className="mt-2 text-sm font-semibold">{lead.nombre}</p>
                <p className="text-xs text-muted-foreground">{lead.ciudad}</p>
                <div className="mt-2 flex items-center gap-1.5">
                  <StatusBadge status={lead.estado} />
                  <ChannelBadge channel={lead.canal} />
                </div>
              </div>

              {/* contacto */}
              <div className="space-y-2 text-sm">
                <div className="flex items-center gap-2 text-muted-foreground">
                  <Phone className="h-3.5 w-3.5" />
                  <span className="truncate text-foreground">{lead.telefono}</span>
                </div>
                <div className="flex items-center gap-2 text-muted-foreground">
                  <Mail className="h-3.5 w-3.5" />
                  <span className="truncate text-foreground">{lead.email}</span>
                </div>
                <div className="flex items-center gap-2 text-muted-foreground">
                  <MapPin className="h-3.5 w-3.5" />
                  <span className="truncate text-foreground">{lead.destino}</span>
                </div>
                <div className="flex items-center gap-2 text-muted-foreground">
                  <DollarSign className="h-3.5 w-3.5" />
                  <span className="truncate font-medium text-foreground">
                    {formatCurrency(lead.presupuesto)}
                  </span>
                </div>
              </div>

              {/* score */}
              <div>
                <div className="mb-1 flex items-center justify-between text-xs">
                  <span className="text-muted-foreground">Lead score</span>
                  <span className="font-semibold tabular-nums">{lead.score}/100</span>
                </div>
                <Progress
                  value={lead.score}
                  indicatorClassName={cn(
                    lead.score >= 70 && "bg-emerald-500",
                    lead.score >= 40 && lead.score < 70 && "bg-amber-500",
                    lead.score < 40 && "bg-rose-500",
                  )}
                />
              </div>

              <Separator />

              {/* info IA */}
              <div className="rounded-lg border border-violet-500/30 bg-violet-500/5 p-3">
                <p className="mb-2 flex items-center gap-1.5 text-xs font-semibold text-violet-600 dark:text-violet-300">
                  <Sparkles className="h-3.5 w-3.5" /> Información capturada por IA
                </p>
                <dl className="space-y-1.5 text-xs">
                  <div className="flex items-center justify-between">
                    <dt className="flex items-center gap-1.5 text-muted-foreground">
                      <MapPin className="h-3 w-3" /> Destino
                    </dt>
                    <dd className="font-medium">{lead.destino}</dd>
                  </div>
                  <div className="flex items-center justify-between">
                    <dt className="flex items-center gap-1.5 text-muted-foreground">
                      <DollarSign className="h-3 w-3" /> Presupuesto
                    </dt>
                    <dd className="font-medium">{formatCurrency(lead.presupuesto)}</dd>
                  </div>
                  <div className="flex items-center justify-between">
                    <dt className="flex items-center gap-1.5 text-muted-foreground">
                      <Users className="h-3 w-3" /> Viajeros
                    </dt>
                    <dd className="font-medium">{lead.viajeros}</dd>
                  </div>
                  <div className="flex items-center justify-between">
                    <dt className="flex items-center gap-1.5 text-muted-foreground">
                      <Calendar className="h-3 w-3" /> Fecha viaje
                    </dt>
                    <dd className="font-medium">{formatDate(lead.fechaViaje)}</dd>
                  </div>
                </dl>
              </div>

              {/* etiquetas */}
              <div>
                <p className="mb-2 text-xs font-semibold text-muted-foreground">Etiquetas</p>
                <div className="flex flex-wrap gap-1">
                  {active.etiquetas.length > 0 ? (
                    active.etiquetas.map((e) => (
                      <Badge key={e} variant="secondary" className="text-[10px]">
                        {e}
                      </Badge>
                    ))
                  ) : (
                    <span className="text-xs text-muted-foreground">Sin etiquetas</span>
                  )}
                  <button className="flex items-center gap-0.5 rounded-full border border-dashed border-border px-2 py-0.5 text-[10px] text-muted-foreground hover:bg-muted">
                    <Plus className="h-2.5 w-2.5" /> Agregar
                  </button>
                </div>
              </div>

              {/* vendedor */}
              <div>
                <p className="mb-2 text-xs font-semibold text-muted-foreground">
                  Vendedor asignado
                </p>
                <div className="flex items-center gap-2 rounded-lg border border-border p-2">
                  <Avatar name={lead.vendedor} className="h-7 w-7 text-[10px]" />
                  <div className="min-w-0 flex-1">
                    <p className="truncate text-xs font-medium">{lead.vendedor}</p>
                    <p className="text-[10px] text-muted-foreground">Travel Advisor</p>
                  </div>
                </div>
              </div>

              <Separator />

              {/* acciones rápidas */}
              <div className="space-y-2">
                <Button variant="gradient" size="sm" className="w-full justify-start">
                  <Plus className="h-4 w-4" /> Crear oportunidad
                </Button>
                <Button variant="outline" size="sm" className="w-full justify-start">
                  <CalendarPlus className="h-4 w-4" /> Agendar seguimiento
                </Button>
                <Link href={`/leads/${lead.id}`} className="block">
                  <Button variant="outline" size="sm" className="w-full justify-start">
                    <ExternalLink className="h-4 w-4" /> Ver perfil completo
                  </Button>
                </Link>
              </div>
            </div>
          )}
        </aside>
      </div>
    </div>
  );
}
