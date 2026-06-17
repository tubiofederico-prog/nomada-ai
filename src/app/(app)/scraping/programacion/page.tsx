"use client";

import * as React from "react";
import {
  CalendarClock,
  Save,
  Clock,
  Radar,
  Bell,
  Timer,
  RefreshCw,
  CheckCircle2,
  Mail,
} from "lucide-react";
import { PageHeader, SectionCard } from "@/components/shared/page-header";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Switch } from "@/components/ui/switch";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select } from "@/components/ui/select";
import {
  operadores as operadoresBase,
  proximasEjecuciones,
  DIAS_SEMANA,
  type Operador,
  type Frecuencia,
} from "@/lib/scraping";
import { cn } from "@/lib/utils";

const proximas = proximasEjecuciones();

export default function ProgramacionPage() {
  const [ops, setOps] = React.useState<Operador[]>(operadoresBase);
  const [saved, setSaved] = React.useState(false);

  // global settings
  const [timeout, setTimeoutVal] = React.useState("120");
  const [reintentos, setReintentos] = React.useState("3");
  const [notifEmail, setNotifEmail] = React.useState(true);

  const update = (id: string, patch: Partial<Operador>) =>
    setOps((prev) => prev.map((o) => (o.id === id ? { ...o, ...patch } : o)));

  const toggleDia = (id: string, dia: string) =>
    setOps((prev) =>
      prev.map((o) =>
        o.id === id
          ? {
              ...o,
              dias: o.dias.includes(dia) ? o.dias.filter((d) => d !== dia) : [...o.dias, dia],
            }
          : o,
      ),
    );

  const guardar = () => {
    setSaved(true);
    setTimeout(() => setSaved(false), 2500);
  };

  return (
    <div className="pb-24">
      <PageHeader
        title="Programación de scraping"
        description="Configurá la frecuencia y los horarios de scraping automático por operador"
      >
        <Badge variant="info" className="gap-1">
          <CalendarClock className="h-3 w-3" /> {ops.filter((o) => o.activo).length} activos
        </Badge>
      </PageHeader>

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-3">
        {/* Cards de operadores */}
        <div className="space-y-5 lg:col-span-2">
          {ops.map((op) => (
            <div key={op.id} className="rounded-xl border border-border bg-card p-5 shadow-sm">
              <div className="flex items-center gap-3">
                <div
                  className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-lg bg-gradient-to-br ${op.color} text-base font-bold text-white`}
                >
                  {op.nombre[0]}
                </div>
                <div className="min-w-0 flex-1">
                  <h3 className="font-semibold">{op.nombre}</h3>
                  <p className="text-xs text-muted-foreground">
                    {op.activo ? "Scraping automático activo" : "Pausado"}
                  </p>
                </div>
                <Switch checked={op.activo} onCheckedChange={(v) => update(op.id, { activo: v })} />
              </div>

              <div
                className={cn(
                  "mt-4 grid grid-cols-1 gap-4 sm:grid-cols-2",
                  !op.activo && "pointer-events-none opacity-50",
                )}
              >
                <div className="space-y-1.5">
                  <Label className="flex items-center gap-1.5">
                    <RefreshCw className="h-3.5 w-3.5" /> Frecuencia
                  </Label>
                  <Select
                    value={op.frecuencia}
                    onChange={(e) =>
                      update(op.id, { frecuencia: e.target.value as Frecuencia })
                    }
                  >
                    <option value="Diario">Diario</option>
                    <option value="Semanal">Semanal</option>
                    <option value="Mensual">Mensual</option>
                  </Select>
                </div>
                <div className="space-y-1.5">
                  <Label className="flex items-center gap-1.5">
                    <Clock className="h-3.5 w-3.5" /> Hora de ejecución
                  </Label>
                  <Input
                    type="time"
                    value={op.hora}
                    onChange={(e) => update(op.id, { hora: e.target.value })}
                  />
                </div>

                {op.frecuencia === "Semanal" && (
                  <div className="space-y-1.5 sm:col-span-2">
                    <Label>Días de la semana</Label>
                    <div className="flex flex-wrap gap-2">
                      {DIAS_SEMANA.map((d) => {
                        const on = op.dias.includes(d);
                        return (
                          <button
                            key={d}
                            type="button"
                            onClick={() => toggleDia(op.id, d)}
                            className={cn(
                              "rounded-lg border px-3 py-1.5 text-xs font-medium transition-colors",
                              on
                                ? "border-primary bg-primary text-primary-foreground"
                                : "border-border bg-background text-muted-foreground hover:bg-accent",
                            )}
                          >
                            {d}
                          </button>
                        );
                      })}
                    </div>
                  </div>
                )}

                {op.frecuencia === "Mensual" && (
                  <div className="space-y-1.5">
                    <Label>Día del mes</Label>
                    <Select
                      value={String(op.diaMes)}
                      onChange={(e) => update(op.id, { diaMes: Number(e.target.value) })}
                    >
                      {Array.from({ length: 28 }).map((_, i) => (
                        <option key={i + 1} value={i + 1}>
                          Día {i + 1}
                        </option>
                      ))}
                    </Select>
                  </div>
                )}
              </div>

              <div className="mt-4 flex justify-end border-t border-border pt-4">
                <Button variant="outline" size="sm" onClick={guardar}>
                  <Save className="h-4 w-4" /> Guardar
                </Button>
              </div>
            </div>
          ))}
        </div>

        {/* Columna derecha: próximas + ajustes globales */}
        <div className="space-y-6">
          <SectionCard
            title="Próximas ejecuciones"
            description="Agenda de scraping programado"
            bodyClassName="space-y-3"
          >
            {proximas.map((p, i) => (
              <div
                key={p.operadorId}
                className="flex items-center gap-3 rounded-lg border border-border p-3"
              >
                <div
                  className={cn(
                    "flex h-9 w-9 items-center justify-center rounded-lg",
                    i === 0 ? "bg-indigo-500/12 text-indigo-500" : "bg-muted text-muted-foreground",
                  )}
                >
                  <Radar className="h-4 w-4" />
                </div>
                <div className="min-w-0 flex-1">
                  <p className="truncate text-sm font-medium">{p.operador}</p>
                  <p className="text-xs text-muted-foreground">
                    {p.cuando} · {p.hora} · {p.frecuencia}
                  </p>
                </div>
                {i === 0 && <Badge variant="purple">Próxima</Badge>}
              </div>
            ))}
          </SectionCard>

          <SectionCard
            title="Ajustes globales"
            description="Aplican a todas las ejecuciones"
            bodyClassName="space-y-4"
          >
            <div className="space-y-1.5">
              <Label className="flex items-center gap-1.5">
                <Timer className="h-3.5 w-3.5" /> Timeout por operador (seg)
              </Label>
              <Input
                type="number"
                value={timeout}
                onChange={(e) => setTimeoutVal(e.target.value)}
              />
            </div>
            <div className="space-y-1.5">
              <Label className="flex items-center gap-1.5">
                <RefreshCw className="h-3.5 w-3.5" /> Reintentos ante error
              </Label>
              <Select value={reintentos} onChange={(e) => setReintentos(e.target.value)}>
                {[0, 1, 2, 3, 5].map((n) => (
                  <option key={n} value={n}>
                    {n} {n === 1 ? "reintento" : "reintentos"}
                  </option>
                ))}
              </Select>
            </div>
            <div className="flex items-center justify-between gap-3 rounded-lg border border-border p-3">
              <div className="flex items-center gap-2">
                <Mail className="h-4 w-4 text-muted-foreground" />
                <div>
                  <p className="text-sm font-medium">Notificar por email</p>
                  <p className="text-xs text-muted-foreground">Avisar ante fallos de scraping</p>
                </div>
              </div>
              <Switch checked={notifEmail} onCheckedChange={setNotifEmail} />
            </div>
            <div className="flex items-center gap-2 rounded-lg bg-muted/50 p-3 text-xs text-muted-foreground">
              <Bell className="h-4 w-4 shrink-0" />
              Las alertas se envían a operaciones@bestway.com
            </div>
          </SectionCard>
        </div>
      </div>

      {/* Sticky guardar */}
      <div className="fixed bottom-0 left-0 right-0 z-40 border-t border-border bg-card/95 backdrop-blur supports-[backdrop-filter]:bg-card/80">
        <div className="mx-auto flex max-w-screen-2xl items-center justify-between gap-3 px-4 py-3 sm:px-6 lg:px-8">
          <p className="flex items-center gap-2 text-sm text-muted-foreground">
            {saved ? (
              <>
                <CheckCircle2 className="h-4 w-4 text-emerald-500" /> Programación guardada
              </>
            ) : (
              <>
                <CalendarClock className="h-4 w-4" /> {ops.filter((o) => o.activo).length} de{" "}
                {ops.length} operadores con scraping automático
              </>
            )}
          </p>
          <Button variant="gradient" onClick={guardar}>
            <Save className="h-4 w-4" /> Guardar programación
          </Button>
        </div>
      </div>
    </div>
  );
}
