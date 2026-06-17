"use client";

import { useState } from "react";
import Link from "next/link";
import {
  ArrowLeft,
  Building2,
  Upload,
  Save,
  Check,
  CreditCard,
  Download,
  Sparkles,
  Palette,
  Bell,
} from "lucide-react";
import { PageHeader, SectionCard } from "@/components/shared/page-header";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select } from "@/components/ui/select";
import { Badge } from "@/components/ui/badge";
import { Switch } from "@/components/ui/switch";
import { Progress } from "@/components/ui/progress";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { formatCurrency, formatDate } from "@/lib/utils";

const planFeatures = [
  "Leads y conversaciones ilimitadas",
  "Agente IA Nora con modelos premium",
  "Hasta 25 usuarios y roles personalizados",
  "Integraciones omnicanal (WhatsApp, IG, FB)",
  "Analytics avanzado y reportes exportables",
  "Soporte prioritario 24/7 + onboarding",
];

const usage = [
  { label: "Mensajes IA", used: 38420, limit: 50000, tone: "bg-chart-1" },
  { label: "Usuarios activos", used: 6, limit: 25, tone: "bg-chart-3" },
  { label: "Almacenamiento", used: 42, limit: 100, tone: "bg-chart-4", suffix: " GB" },
];

const facturas = [
  { id: "f1", numero: "FC-A-0001-00000142", fecha: "2026-06-01", monto: 1490, estado: "Pagada" },
  { id: "f2", numero: "FC-A-0001-00000128", fecha: "2026-05-01", monto: 1490, estado: "Pagada" },
  { id: "f3", numero: "FC-A-0001-00000114", fecha: "2026-04-01", monto: 1490, estado: "Pagada" },
  { id: "f4", numero: "FC-A-0001-00000099", fecha: "2026-03-01", monto: 1290, estado: "Pagada" },
];

const brandColors = ["#6366f1", "#8b5cf6", "#0ea5e9", "#10b981", "#f59e0b", "#ec4899", "#ef4444"];

const notifEvents = [
  { key: "lead_email", canal: "Email", label: "Nuevo lead ingresado", def: true },
  { key: "lead_wa", canal: "WhatsApp", label: "Lead caliente sin respuesta", def: true },
  { key: "venta_email", canal: "Email", label: "Venta cerrada", def: true },
  { key: "venta_push", canal: "Push", label: "Venta cerrada", def: false },
  { key: "ia_push", canal: "Push", label: "Derivación de la IA a humano", def: true },
  { key: "camp_email", canal: "Email", label: "Resumen de campañas", def: false },
  { key: "sla_wa", canal: "WhatsApp", label: "SLA de respuesta vencido", def: true },
];

export default function EmpresaPage() {
  const [tab, setTab] = useState("general");
  const [accent, setAccent] = useState("#6366f1");
  const [notifs, setNotifs] = useState<Record<string, boolean>>(
    Object.fromEntries(notifEvents.map((n) => [n.key, n.def])),
  );
  const [saved, setSaved] = useState(false);

  function save() {
    setSaved(true);
    setTimeout(() => setSaved(false), 2000);
  }

  return (
    <div className="pb-24">
      <PageHeader
        title="Empresa"
        description="Datos de la agencia, facturación, marca y notificaciones"
      >
        <Link href="/configuracion">
          <Button variant="outline" size="sm">
            <ArrowLeft className="h-4 w-4" /> Configuración
          </Button>
        </Link>
      </PageHeader>

      <Tabs value={tab} onValueChange={setTab}>
        <TabsList>
          <TabsTrigger value="general">General</TabsTrigger>
          <TabsTrigger value="facturacion">Facturación</TabsTrigger>
          <TabsTrigger value="marca">Marca</TabsTrigger>
          <TabsTrigger value="notificaciones">Notificaciones</TabsTrigger>
        </TabsList>

        {/* GENERAL */}
        <TabsContent value="general">
          <SectionCard title="Datos de la empresa" description="Información fiscal y de contacto">
            <div className="grid grid-cols-1 gap-5 md:grid-cols-2">
              <div className="space-y-1.5">
                <Label>Razón social</Label>
                <Input defaultValue="Bestway Travel S.A." />
              </div>
              <div className="space-y-1.5">
                <Label>Nombre comercial</Label>
                <Input defaultValue="Bestway" />
              </div>
              <div className="space-y-1.5">
                <Label>CUIT / RUT</Label>
                <Input defaultValue="30-71234567-8" />
              </div>
              <div className="space-y-1.5">
                <Label>Condición fiscal</Label>
                <Select defaultValue="ri">
                  <option value="ri">Responsable Inscripto</option>
                  <option value="mono">Monotributo</option>
                  <option value="ex">Exento</option>
                </Select>
              </div>
              <div className="space-y-1.5 md:col-span-2">
                <Label>Dirección</Label>
                <Input defaultValue="Av. del Libertador 4200, Piso 8, CABA" />
              </div>
              <div className="space-y-1.5">
                <Label>Teléfono</Label>
                <Input defaultValue="+54 11 5290-8800" />
              </div>
              <div className="space-y-1.5">
                <Label>Email de contacto</Label>
                <Input type="email" defaultValue="hola@bestway.com" />
              </div>
              <div className="space-y-1.5">
                <Label>Sitio web</Label>
                <Input defaultValue="https://bestway.com" />
              </div>
              <div className="space-y-1.5">
                <Label>Legajo de agencia (EVT)</Label>
                <Input defaultValue="Leg. 18.452 — Disp. 1234/24" />
              </div>
            </div>

            <div className="mt-5 border-t border-border pt-5">
              <Label>Logo de la empresa</Label>
              <div className="mt-2 flex items-center gap-4">
                <div className="flex h-16 w-16 items-center justify-center rounded-xl bg-gradient-to-br from-indigo-500 to-violet-500 text-white">
                  <Building2 className="h-7 w-7" />
                </div>
                <div className="flex-1 rounded-xl border border-dashed border-border p-4 text-center text-sm text-muted-foreground">
                  <Upload className="mx-auto mb-1 h-5 w-5" />
                  Arrastrá un PNG / SVG o
                  <button className="ml-1 font-medium text-primary hover:underline">explorá tus archivos</button>
                </div>
              </div>
            </div>
          </SectionCard>

          <SectionCard title="Regional" description="Preferencias de localización" className="mt-6">
            <div className="grid grid-cols-1 gap-5 md:grid-cols-3">
              <div className="space-y-1.5">
                <Label>Zona horaria</Label>
                <Select defaultValue="ba">
                  <option value="ba">(GMT-3) Buenos Aires</option>
                  <option value="sp">(GMT-3) San Pablo</option>
                  <option value="lim">(GMT-5) Lima</option>
                  <option value="mad">(GMT+1) Madrid</option>
                </Select>
              </div>
              <div className="space-y-1.5">
                <Label>Moneda</Label>
                <Select defaultValue="usd">
                  <option value="usd">USD — Dólar estadounidense</option>
                  <option value="ars">ARS — Peso argentino</option>
                  <option value="eur">EUR — Euro</option>
                  <option value="brl">BRL — Real brasileño</option>
                </Select>
              </div>
              <div className="space-y-1.5">
                <Label>Idioma</Label>
                <Select defaultValue="es-ar">
                  <option value="es-ar">Español (Argentina)</option>
                  <option value="es">Español (neutro)</option>
                  <option value="pt-br">Português (Brasil)</option>
                  <option value="en">English (US)</option>
                </Select>
              </div>
            </div>
          </SectionCard>
        </TabsContent>

        {/* FACTURACIÓN */}
        <TabsContent value="facturacion">
          <div className="grid grid-cols-1 gap-6 lg:grid-cols-3">
            <SectionCard className="lg:col-span-2" title="Plan actual" description="Tu suscripción a Bestway">
              <div className="flex flex-col gap-4 rounded-xl border border-primary/30 bg-primary/5 p-5 sm:flex-row sm:items-center sm:justify-between">
                <div>
                  <div className="flex items-center gap-2">
                    <Sparkles className="h-5 w-5 text-primary" />
                    <span className="text-xl font-bold">Enterprise</span>
                    <Badge variant="success">Activo</Badge>
                  </div>
                  <p className="mt-1 text-sm text-muted-foreground">
                    Facturación mensual · próxima renovación 01 jul 2026
                  </p>
                </div>
                <div className="text-right">
                  <p className="text-2xl font-bold">{formatCurrency(1490)}</p>
                  <p className="text-xs text-muted-foreground">/ mes + impuestos</p>
                </div>
              </div>

              <div className="mt-5 grid grid-cols-1 gap-2 sm:grid-cols-2">
                {planFeatures.map((f) => (
                  <div key={f} className="flex items-start gap-2 text-sm">
                    <Check className="mt-0.5 h-4 w-4 shrink-0 text-emerald-500" />
                    <span>{f}</span>
                  </div>
                ))}
              </div>

              <div className="mt-6 space-y-4 border-t border-border pt-5">
                <p className="text-sm font-semibold">Uso del ciclo actual</p>
                {usage.map((u) => (
                  <div key={u.label}>
                    <div className="mb-1 flex items-center justify-between text-sm">
                      <span className="text-muted-foreground">{u.label}</span>
                      <span className="font-medium">
                        {u.used.toLocaleString("es-AR")}
                        {u.suffix ?? ""} / {u.limit.toLocaleString("es-AR")}
                        {u.suffix ?? ""}
                      </span>
                    </div>
                    <Progress value={(u.used / u.limit) * 100} indicatorClassName={u.tone} />
                  </div>
                ))}
              </div>

              <div className="mt-5 flex gap-2">
                <Button variant="gradient" size="sm">
                  Cambiar de plan
                </Button>
                <Button variant="outline" size="sm">
                  Comparar planes
                </Button>
              </div>
            </SectionCard>

            <SectionCard title="Método de pago" description="Tarjeta registrada">
              <div className="rounded-xl bg-gradient-to-br from-slate-800 to-slate-900 p-5 text-white shadow-md">
                <div className="flex items-center justify-between">
                  <CreditCard className="h-7 w-7 opacity-80" />
                  <span className="text-sm font-medium opacity-80">VISA</span>
                </div>
                <p className="mt-6 font-mono text-lg tracking-widest">•••• •••• •••• 4242</p>
                <div className="mt-3 flex items-center justify-between text-xs opacity-80">
                  <span>NÓMADA TRAVEL S.A.</span>
                  <span>12/28</span>
                </div>
              </div>
              <Button variant="outline" size="sm" className="mt-4 w-full">
                Actualizar tarjeta
              </Button>
              <div className="mt-4 space-y-1.5 border-t border-border pt-4 text-sm">
                <div className="flex justify-between">
                  <span className="text-muted-foreground">Email de facturación</span>
                  <span className="font-medium">finanzas@bestway.com</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-muted-foreground">Próximo cargo</span>
                  <span className="font-medium">01 jul 2026</span>
                </div>
              </div>
            </SectionCard>
          </div>

          <SectionCard
            title="Historial de facturas"
            description="Comprobantes emitidos"
            className="mt-6"
            bodyClassName="p-0"
            action={
              <Button variant="ghost" size="sm">
                <Download className="h-4 w-4" /> Exportar todo
              </Button>
            }
          >
            <Table>
              <TableHeader>
                <TableRow className="hover:bg-transparent">
                  <TableHead>Comprobante</TableHead>
                  <TableHead>Fecha</TableHead>
                  <TableHead>Monto</TableHead>
                  <TableHead>Estado</TableHead>
                  <TableHead className="text-right">Acciones</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {facturas.map((f) => (
                  <TableRow key={f.id}>
                    <TableCell className="font-mono text-xs">{f.numero}</TableCell>
                    <TableCell>{formatDate(f.fecha)}</TableCell>
                    <TableCell className="font-medium">{formatCurrency(f.monto)}</TableCell>
                    <TableCell>
                      <Badge variant="success">{f.estado}</Badge>
                    </TableCell>
                    <TableCell className="text-right">
                      <Button variant="ghost" size="sm">
                        <Download className="h-4 w-4" /> PDF
                      </Button>
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </SectionCard>
        </TabsContent>

        {/* MARCA */}
        <TabsContent value="marca">
          <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
            <SectionCard title="Identidad visual" description="Color de acento y logos">
              <Label>Color de acento</Label>
              <div className="mt-2 flex flex-wrap gap-2.5">
                {brandColors.map((c) => (
                  <button
                    key={c}
                    onClick={() => setAccent(c)}
                    className={`h-9 w-9 rounded-full transition-all ${
                      accent === c ? "ring-2 ring-offset-2 ring-offset-background" : ""
                    }`}
                    style={{ background: c, boxShadow: accent === c ? `0 0 0 2px ${c}` : undefined }}
                    aria-label={c}
                  >
                    {accent === c && <Check className="mx-auto h-4 w-4 text-white" />}
                  </button>
                ))}
              </div>

              <div className="mt-5 space-y-1.5">
                <Label>Logo principal (fondo claro)</Label>
                <div className="flex items-center gap-3 rounded-xl border border-dashed border-border p-4 text-sm text-muted-foreground">
                  <Palette className="h-5 w-5" />
                  <span className="flex-1">nomada-logo.svg</span>
                  <Button variant="outline" size="sm">
                    <Upload className="h-4 w-4" /> Reemplazar
                  </Button>
                </div>
              </div>
              <div className="mt-4 space-y-1.5">
                <Label>Favicon</Label>
                <div className="flex items-center gap-3 rounded-xl border border-dashed border-border p-4 text-sm text-muted-foreground">
                  <Palette className="h-5 w-5" />
                  <span className="flex-1">favicon.ico</span>
                  <Button variant="outline" size="sm">
                    <Upload className="h-4 w-4" /> Reemplazar
                  </Button>
                </div>
              </div>
            </SectionCard>

            <SectionCard title="Vista previa" description="Cómo se verá tu marca">
              <div className="rounded-xl border border-border p-5">
                <div className="flex items-center gap-3">
                  <div
                    className="flex h-11 w-11 items-center justify-center rounded-xl text-white"
                    style={{ background: accent }}
                  >
                    <Building2 className="h-5 w-5" />
                  </div>
                  <div>
                    <p className="font-bold">Bestway</p>
                    <p className="text-xs text-muted-foreground">Bestway Travel S.A.</p>
                  </div>
                </div>
                <div className="mt-5 flex flex-wrap gap-2">
                  <button
                    className="rounded-lg px-4 py-2 text-sm font-medium text-white shadow-sm"
                    style={{ background: accent }}
                  >
                    Botón primario
                  </button>
                  <button className="rounded-lg border border-border px-4 py-2 text-sm font-medium">
                    Botón secundario
                  </button>
                </div>
                <div className="mt-4 flex flex-wrap gap-2">
                  <span
                    className="rounded-full px-2.5 py-0.5 text-xs font-medium text-white"
                    style={{ background: accent }}
                  >
                    Etiqueta
                  </span>
                  <span
                    className="rounded-full px-2.5 py-0.5 text-xs font-medium"
                    style={{ background: `${accent}1f`, color: accent }}
                  >
                    Suave
                  </span>
                </div>
                <p className="mt-4 text-xs text-muted-foreground">
                  Color seleccionado: <span className="font-mono">{accent}</span>
                </p>
              </div>
            </SectionCard>
          </div>
        </TabsContent>

        {/* NOTIFICACIONES */}
        <TabsContent value="notificaciones">
          <SectionCard
            title="Eventos y canales"
            description="Definí qué notificaciones envía la plataforma y por dónde"
            bodyClassName="p-0"
          >
            <div className="divide-y divide-border">
              {notifEvents.map((n) => (
                <div key={n.key} className="flex items-center justify-between gap-4 px-5 py-3.5">
                  <div className="flex items-center gap-3">
                    <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-muted text-muted-foreground">
                      <Bell className="h-4 w-4" />
                    </span>
                    <div>
                      <p className="text-sm font-medium">{n.label}</p>
                      <Badge variant="secondary" className="mt-1">
                        {n.canal}
                      </Badge>
                    </div>
                  </div>
                  <Switch
                    checked={notifs[n.key]}
                    onCheckedChange={(v) => setNotifs((p) => ({ ...p, [n.key]: v }))}
                  />
                </div>
              ))}
            </div>
          </SectionCard>
        </TabsContent>
      </Tabs>

      {/* Sticky guardar */}
      <div className="fixed inset-x-0 bottom-0 z-40 border-t border-border bg-card/80 backdrop-blur-md md:left-[var(--sidebar-width,0)]">
        <div className="mx-auto flex max-w-7xl items-center justify-between gap-3 px-6 py-3">
          <p className="text-sm text-muted-foreground">
            {saved ? (
              <span className="flex items-center gap-1.5 text-emerald-600 dark:text-emerald-400">
                <Check className="h-4 w-4" /> Cambios guardados
              </span>
            ) : (
              "Tenés cambios sin guardar"
            )}
          </p>
          <div className="flex gap-2">
            <Button variant="ghost" size="sm">
              Descartar
            </Button>
            <Button variant="gradient" size="sm" onClick={save}>
              <Save className="h-4 w-4" /> Guardar cambios
            </Button>
          </div>
        </div>
      </div>
    </div>
  );
}
