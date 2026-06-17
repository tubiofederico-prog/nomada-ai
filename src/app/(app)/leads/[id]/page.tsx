"use client";

import * as React from "react";
import { useParams, useRouter } from "next/navigation";
import Link from "next/link";
import {
  ArrowLeft,
  Pencil,
  MessageCircle,
  Plus,
  Sparkles,
  MapPin,
  DollarSign,
  CalendarDays,
  Users,
  Phone,
  Mail,
  Building2,
  UserCheck,
  Clock,
  CheckCircle2,
  PhoneCall,
  FileText,
  Send,
  Bot,
  Star,
  TrendingUp,
  Search as SearchIcon,
} from "lucide-react";
import { PageHeader, SectionCard } from "@/components/shared/page-header";
import { StatusBadge, ChannelBadge } from "@/components/shared/status-badge";
import { EmptyState } from "@/components/shared/empty-state";
import { RadialGauge } from "@/components/shared/charts";
import { Button } from "@/components/ui/button";
import { Avatar } from "@/components/ui/avatar";
import { Badge } from "@/components/ui/badge";
import { Textarea } from "@/components/ui/textarea";
import { Tabs, TabsList, TabsTrigger, TabsContent } from "@/components/ui/tabs";
import { Progress } from "@/components/ui/progress";
import { getLead, conversacionesDeLead, vendedores } from "@/lib/data";
import { formatCurrency, formatDate, relativeTime } from "@/lib/utils";

const timelineEvents = [
  { icon: Sparkles, tone: "text-violet-500", title: "Lead captado por IA", desc: "Nora IA detectó intención de compra en WhatsApp", dias: 12 },
  { icon: MessageCircle, tone: "text-emerald-500", title: "Primera conversación", desc: "Consulta inicial de precio y disponibilidad", dias: 12 },
  { icon: FileText, tone: "text-sky-500", title: "Cotización enviada", desc: "Propuesta de paquete con 3 alternativas", dias: 9 },
  { icon: PhoneCall, tone: "text-amber-500", title: "Llamada de seguimiento", desc: "Se resolvieron objeciones sobre financiación", dias: 6 },
  { icon: UserCheck, tone: "text-indigo-500", title: "Derivado a asesor", desc: "Asignado para cierre comercial", dias: 3 },
  { icon: CheckCircle2, tone: "text-emerald-500", title: "Último contacto", desc: "Esperando confirmación de fechas", dias: 1 },
];

export default function LeadDetailPage() {
  const params = useParams();
  const router = useRouter();
  const id = String(params.id);
  const lead = getLead(id);
  const [tab, setTab] = React.useState("resumen");
  const [nota, setNota] = React.useState("");
  const [notasExtra, setNotasExtra] = React.useState<{ texto: string; dias: number }[]>([]);

  if (!lead) {
    return (
      <div>
        <PageHeader title="Lead no encontrado" description="El lead solicitado no existe o fue eliminado" />
        <EmptyState
          icon={SearchIcon}
          title="No encontramos este lead"
          description="Puede que el identificador sea incorrecto o que el lead ya no esté disponible."
          action={
            <Link href="/leads">
              <Button variant="gradient" size="sm">
                <ArrowLeft className="h-4 w-4" /> Volver a leads
              </Button>
            </Link>
          }
        />
      </div>
    );
  }

  const convs = conversacionesDeLead(lead.id);
  const vendedor = vendedores.find((v) => v.id === lead.vendedorId);

  const oportunidades = [
    { id: "op1", nombre: `Paquete ${lead.destino} ${lead.viajeros} pax`, monto: lead.presupuesto, estado: "En negociación", tone: "warning" as const },
    { id: "op2", nombre: `Upgrade All Inclusive`, monto: Math.round(lead.presupuesto * 0.28), estado: "Propuesta", tone: "info" as const },
  ];

  const actividades = [
    { tipo: "Email abierto", desc: "Abrió la cotización enviada por mail", dias: 2 },
    { tipo: "Click en propuesta", desc: "Visitó la landing del paquete 3 veces", dias: 4 },
    { tipo: "WhatsApp leído", desc: "Leyó el último mensaje sin responder", dias: 5 },
    { tipo: "Formulario web", desc: "Completó el formulario de contacto", dias: 12 },
  ];

  const historial = [
    { campo: "Estado", de: "Calificado", a: lead.estado, dias: 3 },
    { campo: "Vendedor asignado", de: "Sin asignar", a: lead.vendedor, dias: 9 },
    { campo: "Presupuesto", de: "—", a: formatCurrency(lead.presupuesto), dias: 11 },
    { campo: "Canal de origen", de: "—", a: lead.canal, dias: 12 },
  ];

  return (
    <div>
      <PageHeader title={lead.nombre} description={`Lead ${lead.id} · captado vía ${lead.canal}`}>
        <Button variant="outline" size="sm" onClick={() => router.push("/leads")}>
          <ArrowLeft className="h-4 w-4" /> Volver
        </Button>
        <Button variant="outline" size="sm">
          <Pencil className="h-4 w-4" /> Editar
        </Button>
        <Link href="/bandeja">
          <Button variant="outline" size="sm">
            <MessageCircle className="h-4 w-4" /> Enviar WhatsApp
          </Button>
        </Link>
        <Button variant="gradient" size="sm">
          <Plus className="h-4 w-4" /> Crear oportunidad
        </Button>
      </PageHeader>

      {/* Hero header card */}
      <div className="mb-6 rounded-xl border border-border bg-card p-6 shadow-sm">
        <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
          <div className="flex items-center gap-4">
            <Avatar name={lead.nombre} className="h-16 w-16 text-lg" />
            <div>
              <div className="flex flex-wrap items-center gap-2">
                <h2 className="text-xl font-bold tracking-tight">{lead.nombre}</h2>
                <StatusBadge status={lead.estado} />
                <ChannelBadge channel={lead.canal} />
                {lead.atendidoPorIA && (
                  <Badge variant="purple" className="gap-1">
                    <Sparkles className="h-3 w-3" /> Atendido por IA
                  </Badge>
                )}
              </div>
              <p className="mt-1 flex items-center gap-3 text-sm text-muted-foreground">
                <span className="flex items-center gap-1"><MapPin className="h-3.5 w-3.5" /> {lead.destino}</span>
                <span className="flex items-center gap-1"><Building2 className="h-3.5 w-3.5" /> {lead.ciudad}</span>
                <span className="flex items-center gap-1"><Clock className="h-3.5 w-3.5" /> {relativeTime(lead.ultimoContacto)}</span>
              </p>
            </div>
          </div>
          <div className="flex items-center gap-6">
            <div className="text-center">
              <p className="text-xs text-muted-foreground">Presupuesto</p>
              <p className="text-lg font-bold">{formatCurrency(lead.presupuesto)}</p>
            </div>
            <div className="h-10 w-px bg-border" />
            <div className="text-center">
              <p className="text-xs text-muted-foreground">Score IA</p>
              <p className="text-lg font-bold text-violet-600 dark:text-violet-400">{lead.score}</p>
            </div>
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-3">
        {/* Left column */}
        <div className="lg:col-span-2">
          <Tabs value={tab} onValueChange={setTab}>
            <TabsList className="flex-wrap">
              <TabsTrigger value="resumen">Resumen</TabsTrigger>
              <TabsTrigger value="timeline">Timeline</TabsTrigger>
              <TabsTrigger value="conversaciones">Conversaciones</TabsTrigger>
              <TabsTrigger value="notas">Notas</TabsTrigger>
              <TabsTrigger value="actividades">Actividades</TabsTrigger>
              <TabsTrigger value="historial">Historial</TabsTrigger>
            </TabsList>

            <TabsContent value="resumen">
              <div className="space-y-6">
                <SectionCard title="Datos personales" description="Información de contacto del prospecto">
                  <dl className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                    <Field icon={Users} label="Nombre completo" value={lead.nombre} />
                    <Field icon={Mail} label="Email" value={lead.email} />
                    <Field icon={Phone} label="Teléfono" value={lead.telefono} />
                    <Field icon={Building2} label="Ciudad" value={lead.ciudad} />
                    <Field icon={CalendarDays} label="Fecha de ingreso" value={formatDate(lead.fecha)} />
                    <Field icon={Clock} label="Último contacto" value={relativeTime(lead.ultimoContacto)} />
                  </dl>
                </SectionCard>

                <div className="rounded-xl border border-border bg-card shadow-sm">
                  <div className="flex items-center justify-between gap-3 border-b border-border px-5 py-4">
                    <div>
                      <h3 className="flex items-center gap-1.5 font-semibold tracking-tight">
                        <Sparkles className="h-4 w-4 text-violet-500" /> Información capturada por IA
                      </h3>
                      <p className="mt-0.5 text-xs text-muted-foreground">Datos extraídos automáticamente de la conversación</p>
                    </div>
                  </div>
                  <div className="p-5">
                  <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                    <AiField icon={MapPin} label="Destino de interés" value={lead.destino} />
                    <AiField icon={DollarSign} label="Presupuesto estimado" value={formatCurrency(lead.presupuesto)} />
                    <AiField icon={CalendarDays} label="Fecha de viaje" value={formatDate(lead.fechaViaje)} />
                    <AiField icon={Users} label="Viajeros" value={`${lead.viajeros} personas`} />
                  </div>
                  <div className="mt-4 rounded-lg border border-violet-500/20 bg-violet-500/5 p-3 text-sm text-muted-foreground">
                    <span className="font-medium text-violet-600 dark:text-violet-400">Nora IA · </span>
                    {lead.notas}
                  </div>
                  </div>
                </div>
              </div>
            </TabsContent>

            <TabsContent value="timeline">
              <SectionCard title="Línea de tiempo" description="Recorrido del lead desde su captación">
                <ol className="relative space-y-6 before:absolute before:left-[15px] before:top-2 before:h-[calc(100%-1rem)] before:w-px before:bg-border">
                  {timelineEvents.map((e, i) => (
                    <li key={i} className="relative flex gap-4">
                      <span className="z-10 flex h-8 w-8 shrink-0 items-center justify-center rounded-full border border-border bg-card shadow-sm">
                        <e.icon className={`h-4 w-4 ${e.tone}`} />
                      </span>
                      <div className="flex-1 pt-0.5">
                        <div className="flex items-center justify-between">
                          <p className="text-sm font-medium">{e.title}</p>
                          <span className="text-xs text-muted-foreground">{relativeTime(new Date(Date.now() - e.dias * 86400000))}</span>
                        </div>
                        <p className="text-sm text-muted-foreground">{e.desc}</p>
                      </div>
                    </li>
                  ))}
                </ol>
              </SectionCard>
            </TabsContent>

            <TabsContent value="conversaciones">
              <SectionCard
                title="Conversaciones"
                description={`${convs.length} conversación(es) vinculadas a este lead`}
                action={
                  <Link href="/bandeja">
                    <Button variant="ghost" size="sm">Abrir bandeja</Button>
                  </Link>
                }
              >
                {convs.length === 0 ? (
                  <EmptyState icon={MessageCircle} title="Sin conversaciones" description="Este lead todavía no tiene conversaciones registradas." />
                ) : (
                  <div className="space-y-2">
                    {convs.map((c) => (
                      <Link
                        key={c.id}
                        href="/bandeja"
                        className="flex items-center gap-3 rounded-lg border border-border p-3 transition-colors hover:bg-accent"
                      >
                        <div className="flex h-9 w-9 items-center justify-center rounded-full bg-muted">
                          {c.asignado === "IA" ? <Bot className="h-4 w-4 text-violet-500" /> : <UserCheck className="h-4 w-4 text-indigo-500" />}
                        </div>
                        <div className="min-w-0 flex-1">
                          <div className="flex items-center gap-2">
                            <ChannelBadge channel={c.canal} />
                            <span className="text-xs text-muted-foreground">{c.intencion}</span>
                          </div>
                          <p className="mt-0.5 truncate text-sm text-muted-foreground">{c.ultimoMensaje}</p>
                        </div>
                        <div className="text-right">
                          <Badge variant={c.estado === "Resuelta" ? "success" : c.estado === "Pendiente" ? "warning" : "info"}>{c.estado}</Badge>
                          <p className="mt-1 text-[11px] text-muted-foreground">{relativeTime(c.ultimaActividad)}</p>
                        </div>
                      </Link>
                    ))}
                  </div>
                )}
              </SectionCard>
            </TabsContent>

            <TabsContent value="notas">
              <SectionCard title="Notas internas" description="Anotaciones del equipo comercial">
                <div className="mb-4">
                  <Textarea
                    placeholder="Agregar una nota sobre este lead…"
                    value={nota}
                    onChange={(e) => setNota(e.target.value)}
                    rows={3}
                  />
                  <div className="mt-2 flex justify-end">
                    <Button
                      size="sm"
                      variant="gradient"
                      disabled={!nota.trim()}
                      onClick={() => {
                        setNotasExtra((prev) => [{ texto: nota.trim(), dias: 0 }, ...prev]);
                        setNota("");
                      }}
                    >
                      <Plus className="h-4 w-4" /> Agregar nota
                    </Button>
                  </div>
                </div>
                <div className="space-y-3">
                  {[{ texto: lead.notas, dias: 1 }, ...notasExtra].map((n, i) => (
                    <div key={i} className="flex gap-3 rounded-lg border border-border p-3">
                      <Avatar name="Lucía Fernández" className="h-7 w-7 text-[10px]" />
                      <div className="flex-1">
                        <div className="flex items-center justify-between">
                          <span className="text-xs font-medium">Lucía Fernández</span>
                          <span className="text-[11px] text-muted-foreground">{n.dias === 0 ? "ahora" : relativeTime(new Date(Date.now() - n.dias * 86400000))}</span>
                        </div>
                        <p className="mt-1 text-sm text-muted-foreground">{n.texto}</p>
                      </div>
                    </div>
                  ))}
                </div>
              </SectionCard>
            </TabsContent>

            <TabsContent value="actividades">
              <SectionCard title="Actividades" description="Interacciones y engagement del lead">
                <div className="space-y-2">
                  {actividades.map((a, i) => (
                    <div key={i} className="flex items-center gap-3 rounded-lg border border-border p-3">
                      <div className="flex h-8 w-8 items-center justify-center rounded-full bg-indigo-500/10">
                        <TrendingUp className="h-4 w-4 text-indigo-500" />
                      </div>
                      <div className="min-w-0 flex-1">
                        <p className="text-sm font-medium">{a.tipo}</p>
                        <p className="truncate text-xs text-muted-foreground">{a.desc}</p>
                      </div>
                      <span className="text-xs text-muted-foreground">{relativeTime(new Date(Date.now() - a.dias * 86400000))}</span>
                    </div>
                  ))}
                </div>
              </SectionCard>
            </TabsContent>

            <TabsContent value="historial">
              <SectionCard title="Historial de cambios" description="Auditoría de modificaciones del registro">
                <div className="space-y-2">
                  {historial.map((h, i) => (
                    <div key={i} className="flex items-center gap-3 rounded-lg border border-border p-3 text-sm">
                      <FileText className="h-4 w-4 shrink-0 text-muted-foreground" />
                      <div className="flex-1">
                        <span className="font-medium">{h.campo}</span>{" "}
                        <span className="text-muted-foreground">cambió de </span>
                        <span className="text-muted-foreground line-through">{h.de}</span>{" "}
                        <span className="text-muted-foreground">a </span>
                        <span className="font-medium text-foreground">{h.a}</span>
                      </div>
                      <span className="text-xs text-muted-foreground">{relativeTime(new Date(Date.now() - h.dias * 86400000))}</span>
                    </div>
                  ))}
                </div>
              </SectionCard>
            </TabsContent>
          </Tabs>
        </div>

        {/* Right column */}
        <div className="space-y-6">
          <SectionCard title="Datos rápidos">
            <dl className="space-y-3 text-sm">
              <QuickRow icon={Phone} label="Teléfono" value={lead.telefono} />
              <QuickRow icon={Mail} label="Email" value={lead.email} />
              <QuickRow icon={Building2} label="Ciudad" value={lead.ciudad} />
              <div className="flex items-center justify-between">
                <span className="flex items-center gap-2 text-muted-foreground"><UserCheck className="h-4 w-4" /> Vendedor</span>
                <Link href={`/vendedores/${lead.vendedorId}`} className="flex items-center gap-2 font-medium hover:underline">
                  <Avatar name={lead.vendedor} className="h-6 w-6 text-[10px]" />
                  {lead.vendedor}
                </Link>
              </div>
            </dl>
          </SectionCard>

          <SectionCard title="Oportunidades" description="Negocios asociados al lead">
            <div className="space-y-2">
              {oportunidades.map((o) => (
                <div key={o.id} className="rounded-lg border border-border p-3">
                  <div className="flex items-center justify-between">
                    <p className="text-sm font-medium">{o.nombre}</p>
                    <Badge variant={o.tone}>{o.estado}</Badge>
                  </div>
                  <p className="mt-1 text-lg font-bold">{formatCurrency(o.monto)}</p>
                </div>
              ))}
            </div>
            <Button variant="outline" size="sm" className="mt-3 w-full">
              <Plus className="h-4 w-4" /> Nueva oportunidad
            </Button>
          </SectionCard>

          <SectionCard title="Score IA" description="Probabilidad de conversión estimada">
            <RadialGauge value={lead.score} label="Score" color="var(--chart-5)" />
            <div className="mt-2 space-y-2">
              <ScoreBar label="Intención de compra" value={Math.min(98, lead.score + 6)} />
              <ScoreBar label="Capacidad de pago" value={Math.min(98, lead.score - 4)} />
              <ScoreBar label="Engagement" value={Math.min(98, lead.score + 12)} />
            </div>
            <div className="mt-3 flex items-center gap-2 rounded-lg bg-violet-500/5 p-2 text-xs text-muted-foreground">
              <Sparkles className="h-3.5 w-3.5 text-violet-500" />
              {lead.score >= 70 ? "Lead caliente — priorizar cierre" : lead.score >= 40 ? "Lead tibio — mantener seguimiento" : "Lead frío — nutrir con campañas"}
            </div>
          </SectionCard>

          {vendedor && (
            <SectionCard title="Asesor asignado">
              <div className="flex items-center gap-3">
                <Avatar name={vendedor.nombre} color={vendedor.avatarColor} className="h-11 w-11" />
                <div className="min-w-0">
                  <p className="truncate text-sm font-medium">{vendedor.nombre}</p>
                  <p className="text-xs text-muted-foreground">{vendedor.rol}</p>
                </div>
                <span className="ml-auto flex items-center gap-1 text-sm font-semibold">
                  <Star className="h-4 w-4 fill-amber-400 text-amber-400" /> {vendedor.rating}
                </span>
              </div>
              <Link href={`/vendedores/${vendedor.id}`}>
                <Button variant="outline" size="sm" className="mt-3 w-full">Ver perfil</Button>
              </Link>
            </SectionCard>
          )}
        </div>
      </div>
    </div>
  );
}

function Field({ icon: Icon, label, value }: { icon: React.ElementType; label: string; value: string }) {
  return (
    <div>
      <dt className="flex items-center gap-1.5 text-xs text-muted-foreground"><Icon className="h-3.5 w-3.5" /> {label}</dt>
      <dd className="mt-0.5 text-sm font-medium">{value}</dd>
    </div>
  );
}

function AiField({ icon: Icon, label, value }: { icon: React.ElementType; label: string; value: string }) {
  return (
    <div className="rounded-lg border border-violet-500/20 bg-violet-500/5 p-3">
      <p className="flex items-center gap-1.5 text-xs text-violet-600 dark:text-violet-400">
        <Sparkles className="h-3 w-3" /> {label}
      </p>
      <p className="mt-1 flex items-center gap-1.5 text-sm font-semibold">
        <Icon className="h-4 w-4 text-muted-foreground" /> {value}
      </p>
    </div>
  );
}

function QuickRow({ icon: Icon, label, value }: { icon: React.ElementType; label: string; value: string }) {
  return (
    <div className="flex items-center justify-between gap-2">
      <span className="flex items-center gap-2 text-muted-foreground"><Icon className="h-4 w-4" /> {label}</span>
      <span className="truncate font-medium">{value}</span>
    </div>
  );
}

function ScoreBar({ label, value }: { label: string; value: number }) {
  return (
    <div>
      <div className="mb-1 flex items-center justify-between text-xs">
        <span className="text-muted-foreground">{label}</span>
        <span className="font-medium">{value}%</span>
      </div>
      <Progress value={value} indicatorClassName="bg-violet-500" />
    </div>
  );
}
