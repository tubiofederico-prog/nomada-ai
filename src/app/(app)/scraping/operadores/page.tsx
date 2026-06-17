"use client";

import * as React from "react";
import Link from "next/link";
import {
  Radar,
  Plus,
  Plug,
  Wifi,
  History,
  KeyRound,
  CheckCircle2,
  AlertTriangle,
  PauseCircle,
  Link2,
  Loader2,
  Clock,
  Database,
} from "lucide-react";
import { PageHeader, SectionCard } from "@/components/shared/page-header";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Progress } from "@/components/ui/progress";
import { Switch } from "@/components/ui/switch";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select } from "@/components/ui/select";
import {
  Dialog,
  DialogHeader,
  DialogTitle,
  DialogBody,
  DialogFooter,
} from "@/components/ui/dialog";
import {
  operadores as operadoresBase,
  conexionBadge,
  type Operador,
  type ConexionEstado,
} from "@/lib/scraping";
import { formatNumber, formatCompact } from "@/lib/utils";

const estadoIcon: Record<ConexionEstado, React.ElementType> = {
  Conectado: CheckCircle2,
  Error: AlertTriangle,
  Pausado: PauseCircle,
};

type TestState = "idle" | "testing" | "ok";

export default function OperadoresPage() {
  const [ops, setOps] = React.useState<Operador[]>(operadoresBase);
  const [testing, setTesting] = React.useState<Record<string, TestState>>({});
  const [editOp, setEditOp] = React.useState<Operador | null>(null);
  const [addOpen, setAddOpen] = React.useState(false);

  const toggleActivo = (id: string) =>
    setOps((prev) =>
      prev.map((o) =>
        o.id === id
          ? {
              ...o,
              activo: !o.activo,
              estado: !o.activo ? "Conectado" : "Pausado",
            }
          : o,
      ),
    );

  const probar = (id: string) => {
    setTesting((t) => ({ ...t, [id]: "testing" }));
    setTimeout(() => setTesting((t) => ({ ...t, [id]: "ok" })), 1100);
    setTimeout(() => setTesting((t) => ({ ...t, [id]: "idle" })), 3600);
  };

  return (
    <div>
      <PageHeader
        title="Operadores"
        description="Conexiones de scraping a operadores turísticos mayoristas"
      >
        <Button size="sm" variant="gradient" onClick={() => setAddOpen(true)}>
          <Plus className="h-4 w-4" /> Agregar operador
        </Button>
      </PageHeader>

      <div className="grid grid-cols-1 gap-5 md:grid-cols-2 xl:grid-cols-2">
        {ops.map((op) => {
          const Icon = estadoIcon[op.estado];
          const test = testing[op.id] ?? "idle";
          return (
            <div
              key={op.id}
              className="flex flex-col rounded-xl border border-border bg-card p-5 shadow-sm transition-shadow hover:shadow-md"
            >
              {/* header */}
              <div className="flex items-start gap-3">
                <div
                  className={`flex h-12 w-12 shrink-0 items-center justify-center rounded-xl bg-gradient-to-br ${op.color} text-xl font-bold text-white`}
                >
                  {op.nombre[0]}
                </div>
                <div className="min-w-0 flex-1">
                  <div className="flex items-center gap-2">
                    <h3 className="truncate font-semibold">{op.nombre}</h3>
                    <Badge variant={conexionBadge[op.estado] as any} className="gap-1">
                      <Icon className="h-3 w-3" /> {op.estado}
                    </Badge>
                  </div>
                  <a className="mt-0.5 flex items-center gap-1 truncate text-xs text-muted-foreground hover:text-foreground">
                    <Link2 className="h-3 w-3 shrink-0" /> {op.url}
                  </a>
                </div>
                <Switch checked={op.activo} onCheckedChange={() => toggleActivo(op.id)} />
              </div>

              {/* stats */}
              <div className="mt-4 grid grid-cols-3 gap-3 rounded-lg border border-border bg-background/40 p-3">
                <div>
                  <p className="flex items-center gap-1 text-[11px] text-muted-foreground">
                    <Clock className="h-3 w-3" /> Último scrape
                  </p>
                  <p className="mt-0.5 text-sm font-semibold">
                    {op.ultimoScrapeMin < 60
                      ? `${op.ultimoScrapeMin} min`
                      : `${Math.round(op.ultimoScrapeMin / 60)} h`}
                  </p>
                </div>
                <div>
                  <p className="flex items-center gap-1 text-[11px] text-muted-foreground">
                    <Database className="h-3 w-3" /> Registros
                  </p>
                  <p className="mt-0.5 text-sm font-semibold tabular-nums">
                    {formatCompact(op.totalRegistros)}
                  </p>
                </div>
                <div>
                  <p className="flex items-center gap-1 text-[11px] text-muted-foreground">
                    <Radar className="h-3 w-3" /> Frecuencia
                  </p>
                  <p className="mt-0.5 text-sm font-semibold">{op.frecuencia}</p>
                </div>
              </div>

              {/* success rate */}
              <div className="mt-4">
                <div className="mb-1.5 flex items-center justify-between text-xs">
                  <span className="text-muted-foreground">Tasa de éxito</span>
                  <span className="font-medium tabular-nums">{op.successRate}%</span>
                </div>
                <Progress
                  value={op.successRate}
                  indicatorClassName={
                    op.successRate >= 95
                      ? "bg-emerald-500"
                      : op.successRate >= 85
                        ? "bg-amber-500"
                        : "bg-rose-500"
                  }
                />
              </div>

              {/* actions */}
              <div className="mt-4 flex flex-wrap items-center gap-2 border-t border-border pt-4">
                <Button
                  variant={test === "ok" ? "secondary" : "outline"}
                  size="sm"
                  onClick={() => probar(op.id)}
                  disabled={test === "testing"}
                >
                  {test === "testing" ? (
                    <Loader2 className="h-4 w-4 animate-spin" />
                  ) : test === "ok" ? (
                    <CheckCircle2 className="h-4 w-4 text-emerald-500" />
                  ) : (
                    <Wifi className="h-4 w-4" />
                  )}
                  {test === "testing"
                    ? "Probando…"
                    : test === "ok"
                      ? "Conexión OK"
                      : "Probar conexión"}
                </Button>
                <Link href="/scraping/historial">
                  <Button variant="outline" size="sm">
                    <History className="h-4 w-4" /> Ver historial
                  </Button>
                </Link>
                <Button
                  variant="ghost"
                  size="sm"
                  className="ml-auto"
                  onClick={() => setEditOp(op)}
                >
                  <KeyRound className="h-4 w-4" /> Credenciales
                </Button>
              </div>
            </div>
          );
        })}
      </div>

      <div className="mt-6">
        <SectionCard
          title="Resumen de conexiones"
          description="Estado agregado de todas las fuentes"
        >
          <div className="grid grid-cols-2 gap-4 sm:grid-cols-4">
            <Stat label="Total operadores" value={ops.length} icon={Plug} tone="text-indigo-500" />
            <Stat
              label="Conectados"
              value={ops.filter((o) => o.estado === "Conectado").length}
              icon={CheckCircle2}
              tone="text-emerald-500"
            />
            <Stat
              label="Con error"
              value={ops.filter((o) => o.estado === "Error").length}
              icon={AlertTriangle}
              tone="text-rose-500"
            />
            <Stat
              label="Registros totales"
              value={formatNumber(ops.reduce((a, o) => a + o.totalRegistros, 0))}
              icon={Database}
              tone="text-sky-500"
            />
          </div>
        </SectionCard>
      </div>

      {/* Editar credenciales */}
      <Dialog open={!!editOp} onClose={() => setEditOp(null)} size="md">
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2">
            <KeyRound className="h-5 w-5 text-indigo-500" /> Credenciales · {editOp?.nombre}
          </DialogTitle>
        </DialogHeader>
        <DialogBody className="space-y-4">
          <div className="space-y-1.5">
            <Label>URL del portal</Label>
            <Input defaultValue={editOp?.url} />
          </div>
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <div className="space-y-1.5">
              <Label>Usuario</Label>
              <Input defaultValue={editOp?.usuario} />
            </div>
            <div className="space-y-1.5">
              <Label>Contraseña</Label>
              <Input type="password" defaultValue="••••••••••" />
            </div>
          </div>
          <div className="space-y-1.5">
            <Label>Frecuencia de scraping</Label>
            <Select defaultValue={editOp?.frecuencia}>
              <option value="Diario">Diario</option>
              <option value="Semanal">Semanal</option>
              <option value="Mensual">Mensual</option>
            </Select>
          </div>
        </DialogBody>
        <DialogFooter>
          <Button variant="outline" onClick={() => setEditOp(null)}>
            Cancelar
          </Button>
          <Button variant="gradient" onClick={() => setEditOp(null)}>
            Guardar cambios
          </Button>
        </DialogFooter>
      </Dialog>

      {/* Agregar operador */}
      <Dialog open={addOpen} onClose={() => setAddOpen(false)} size="md">
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2">
            <Plus className="h-5 w-5 text-indigo-500" /> Agregar operador
          </DialogTitle>
        </DialogHeader>
        <DialogBody className="space-y-4">
          <div className="space-y-1.5">
            <Label>Nombre del operador</Label>
            <Input placeholder="Ej. Nuevo Tour Mayorista" />
          </div>
          <div className="space-y-1.5">
            <Label>URL del portal de tarifas</Label>
            <Input placeholder="https://…" />
          </div>
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <div className="space-y-1.5">
              <Label>Usuario</Label>
              <Input placeholder="usuario_b2b" />
            </div>
            <div className="space-y-1.5">
              <Label>Contraseña</Label>
              <Input type="password" placeholder="••••••••" />
            </div>
          </div>
          <div className="space-y-1.5">
            <Label>Frecuencia</Label>
            <Select defaultValue="Diario">
              <option value="Diario">Diario</option>
              <option value="Semanal">Semanal</option>
              <option value="Mensual">Mensual</option>
            </Select>
          </div>
        </DialogBody>
        <DialogFooter>
          <Button variant="outline" onClick={() => setAddOpen(false)}>
            Cancelar
          </Button>
          <Button variant="gradient" onClick={() => setAddOpen(false)}>
            <Plus className="h-4 w-4" /> Crear operador
          </Button>
        </DialogFooter>
      </Dialog>
    </div>
  );
}

function Stat({
  label,
  value,
  icon: Icon,
  tone,
}: {
  label: string;
  value: React.ReactNode;
  icon: React.ElementType;
  tone: string;
}) {
  return (
    <div className="flex items-center gap-3 rounded-lg border border-border bg-background/40 p-3">
      <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-muted">
        <Icon className={`h-4 w-4 ${tone}`} />
      </div>
      <div className="min-w-0">
        <p className="text-lg font-bold leading-tight tabular-nums">{value}</p>
        <p className="truncate text-xs text-muted-foreground">{label}</p>
      </div>
    </div>
  );
}
