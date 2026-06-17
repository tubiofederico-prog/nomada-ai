"use client";

import * as React from "react";
import Link from "next/link";
import {
  ArrowLeft,
  Plus,
  Workflow,
  Zap,
  PlayCircle,
  Target,
  GitBranch,
  Filter,
  Send,
  Clock,
  UserPlus,
  RefreshCw,
  FileText,
  Cake,
  Star,
  ChevronRight,
  type LucideIcon,
} from "lucide-react";
import { PageHeader } from "@/components/shared/page-header";
import { KpiCard } from "@/components/shared/kpi-card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Switch } from "@/components/ui/switch";
import { Badge } from "@/components/ui/badge";
import { Dialog, DialogHeader, DialogTitle, DialogBody, DialogFooter } from "@/components/ui/dialog";
import { formatNumber, cn } from "@/lib/utils";

type NodeKind = "trigger" | "condition" | "action";
interface FlowNode {
  kind: NodeKind;
  icon: LucideIcon;
  label: string;
  detail: string;
}

interface Automation {
  id: string;
  nombre: string;
  desc: string;
  activa: boolean;
  ejecutadas: number;
  conversion: number;
  nodes: FlowNode[];
}

const AUTOMATIONS: Automation[] = [
  {
    id: "a1",
    nombre: "Bienvenida nuevo lead",
    desc: "Saluda y califica al instante a cada lead que ingresa",
    activa: true,
    ejecutadas: 4820,
    conversion: 18.4,
    nodes: [
      { kind: "trigger", icon: UserPlus, label: "Nuevo lead", detail: "Ingresa por cualquier canal" },
      { kind: "condition", icon: Filter, label: "Si es horario laboral", detail: "Lun–Sáb 9–21h" },
      { kind: "action", icon: Send, label: "Enviar saludo", detail: "Plantilla de bienvenida IA" },
    ],
  },
  {
    id: "a2",
    nombre: "Reactivación 30 días sin respuesta",
    desc: "Recupera leads fríos con una oferta personalizada",
    activa: true,
    ejecutadas: 2140,
    conversion: 11.2,
    nodes: [
      { kind: "trigger", icon: Clock, label: "30 días sin respuesta", detail: "Última actividad" },
      { kind: "condition", icon: Filter, label: "Si score ≥ 40", detail: "Lead con potencial" },
      { kind: "action", icon: Send, label: "Enviar promo", detail: "Descuento por canal" },
    ],
  },
  {
    id: "a3",
    nombre: "Carrito abandonado cotización",
    desc: "Recuerda al lead retomar una cotización sin cerrar",
    activa: true,
    ejecutadas: 1685,
    conversion: 24.7,
    nodes: [
      { kind: "trigger", icon: FileText, label: "Cotización sin cierre", detail: "48 hs sin avanzar" },
      { kind: "condition", icon: Filter, label: "Si no compró", detail: "Estado ≠ Ganado" },
      { kind: "action", icon: Send, label: "Recordatorio", detail: "Link a cotización + cuotas" },
    ],
  },
  {
    id: "a4",
    nombre: "Cumpleaños",
    desc: "Felicita y ofrece un beneficio especial",
    activa: false,
    ejecutadas: 940,
    conversion: 8.9,
    nodes: [
      { kind: "trigger", icon: Cake, label: "Cumpleaños del lead", detail: "Fecha registrada" },
      { kind: "condition", icon: Filter, label: "Si cliente", detail: "Compró al menos 1 vez" },
      { kind: "action", icon: Send, label: "Saludo + voucher", detail: "10% en próxima reserva" },
    ],
  },
  {
    id: "a5",
    nombre: "Post-venta NPS",
    desc: "Mide satisfacción tras el viaje y pide reseña",
    activa: true,
    ejecutadas: 1310,
    conversion: 31.5,
    nodes: [
      { kind: "trigger", icon: Star, label: "7 días post viaje", detail: "Tras fecha de regreso" },
      { kind: "condition", icon: Filter, label: "Si viaje completado", detail: "Estado Ganado" },
      { kind: "action", icon: Send, label: "Encuesta NPS", detail: "Pide reseña si ≥ 9" },
    ],
  },
];

const NODE_STYLE: Record<NodeKind, { ring: string; chip: string; tag: string }> = {
  trigger: { ring: "border-indigo-500/40", chip: "bg-indigo-500/12 text-indigo-600 dark:text-indigo-400", tag: "Disparador" },
  condition: { ring: "border-amber-500/40", chip: "bg-amber-500/12 text-amber-600 dark:text-amber-400", tag: "Condición" },
  action: { ring: "border-emerald-500/40", chip: "bg-emerald-500/12 text-emerald-600 dark:text-emerald-400", tag: "Acción" },
};

function FlowDiagram({ nodes }: { nodes: FlowNode[] }) {
  return (
    <div className="flex flex-col gap-2 overflow-x-auto pb-1 md:flex-row md:items-stretch">
      {nodes.map((node, i) => {
        const Icon = node.icon;
        const st = NODE_STYLE[node.kind];
        return (
          <React.Fragment key={i}>
            <div className={cn("min-w-[180px] flex-1 rounded-xl border bg-card p-3 shadow-sm", st.ring)}>
              <div className="mb-2 flex items-center gap-2">
                <span className={cn("flex h-7 w-7 items-center justify-center rounded-lg", st.chip)}>
                  <Icon className="h-4 w-4" />
                </span>
                <span className={cn("rounded-full px-2 py-0.5 text-[10px] font-semibold uppercase tracking-wide", st.chip)}>
                  {st.tag}
                </span>
              </div>
              <p className="text-sm font-medium leading-tight">{node.label}</p>
              <p className="text-xs text-muted-foreground">{node.detail}</p>
            </div>
            {i < nodes.length - 1 && (
              <div className="flex shrink-0 items-center justify-center text-muted-foreground">
                <ChevronRight className="h-5 w-5 rotate-90 md:rotate-0" />
              </div>
            )}
          </React.Fragment>
        );
      })}
    </div>
  );
}

export default function AutomatizacionesPage() {
  const [autos, setAutos] = React.useState(AUTOMATIONS);
  const [dialogOpen, setDialogOpen] = React.useState(false);

  const toggle = (id: string) =>
    setAutos((prev) => prev.map((a) => (a.id === id ? { ...a, activa: !a.activa } : a)));

  const kpis = React.useMemo(() => {
    const activas = autos.filter((a) => a.activa).length;
    const ejecuciones = autos.reduce((s, a) => s + a.ejecutadas, 0);
    const convProm = autos.reduce((s, a) => s + a.conversion, 0) / autos.length;
    return { activas, ejecuciones, convProm: +convProm.toFixed(1) };
  }, [autos]);

  const builderNodes: FlowNode[] = [
    { kind: "trigger", icon: Zap, label: "Elegir disparador", detail: "Nuevo lead, fecha, evento…" },
    { kind: "condition", icon: GitBranch, label: "Agregar condición", detail: "Filtrar la audiencia" },
    { kind: "action", icon: Send, label: "Definir acción", detail: "Enviar mensaje, asignar…" },
  ];

  return (
    <div>
      <PageHeader title="Automatizaciones" description="Flujos de trabajo que ejecutan tu remarketing en piloto automático">
        <Link href="/remarketing">
          <Button variant="outline" size="sm">
            <ArrowLeft className="h-4 w-4" /> Volver
          </Button>
        </Link>
        <Button variant="gradient" size="sm" onClick={() => setDialogOpen(true)}>
          <Plus className="h-4 w-4" /> Nueva automatización
        </Button>
      </PageHeader>

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <KpiCard label="Automatizaciones activas" value={kpis.activas} delta={12.5} icon={Workflow} tone="indigo" hint={`de ${autos.length} totales`} />
        <KpiCard label="Ejecuciones totales" value={formatNumber(kpis.ejecuciones)} delta={28.3} icon={PlayCircle} tone="sky" hint="acumulado" />
        <KpiCard label="Conversión promedio" value={`${kpis.convProm}%`} delta={4.6} icon={Target} tone="emerald" hint="sobre ejecutadas" />
        <KpiCard label="Disparadores" value={autos.length} icon={Zap} tone="amber" hint="configurados" />
      </div>

      <div className="mt-6 space-y-4">
        {autos.map((a) => (
          <div key={a.id} className="rounded-xl border border-border bg-card p-5 shadow-sm">
            <div className="mb-4 flex flex-wrap items-start justify-between gap-3">
              <div className="flex items-start gap-3">
                <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-gradient-to-br from-indigo-500/15 to-violet-500/15 text-primary">
                  <Workflow className="h-5 w-5" />
                </div>
                <div>
                  <div className="flex items-center gap-2">
                    <p className="font-semibold">{a.nombre}</p>
                    <Badge variant={a.activa ? "success" : "slate"}>{a.activa ? "Activa" : "Pausada"}</Badge>
                  </div>
                  <p className="text-sm text-muted-foreground">{a.desc}</p>
                </div>
              </div>
              <div className="flex items-center gap-4">
                <div className="text-right">
                  <p className="text-sm font-semibold tabular-nums">{formatNumber(a.ejecutadas)}</p>
                  <p className="text-[11px] text-muted-foreground">ejecutadas</p>
                </div>
                <div className="text-right">
                  <p className="text-sm font-semibold tabular-nums text-emerald-600 dark:text-emerald-400">{a.conversion}%</p>
                  <p className="text-[11px] text-muted-foreground">conversión</p>
                </div>
                <Switch checked={a.activa} onCheckedChange={() => toggle(a.id)} />
              </div>
            </div>
            <FlowDiagram nodes={a.nodes} />
          </div>
        ))}
      </div>

      <Dialog open={dialogOpen} onClose={() => setDialogOpen(false)} size="xl">
        <DialogHeader>
          <DialogTitle>Nueva automatización</DialogTitle>
        </DialogHeader>
        <DialogBody>
          <Label className="mb-1.5 block">Nombre del flujo</Label>
          <Input placeholder="Ej: Reactivación inactivos premium" className="mb-5" />
          <p className="mb-2 text-sm font-medium">Constructor de flujo</p>
          <div className="rounded-xl border border-dashed border-border bg-muted/30 p-4">
            <FlowDiagram nodes={builderNodes} />
            <button className="mt-4 flex w-full items-center justify-center gap-2 rounded-lg border border-dashed border-border py-2.5 text-sm font-medium text-primary transition-colors hover:bg-primary/5">
              <Plus className="h-4 w-4" /> Agregar paso
            </button>
          </div>
        </DialogBody>
        <DialogFooter>
          <Button variant="outline" onClick={() => setDialogOpen(false)}>Cancelar</Button>
          <Button variant="gradient" onClick={() => setDialogOpen(false)}>
            <RefreshCw className="h-4 w-4" /> Crear y activar
          </Button>
        </DialogFooter>
      </Dialog>
    </div>
  );
}
